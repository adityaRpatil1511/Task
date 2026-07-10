import { taskRepository } from '../repositories/taskRepository';
import { userRepository } from '../repositories/userRepository';
import { notificationService } from './notificationService';
import { mailService } from './mailService';
import { fileService } from './fileService'; // We will create this next
import path from 'path';

export class TaskService {
  async createTask(
    data: {
      title: string;
      description: string;
      priority: string;
      startDate: string;
      dueDate: string;
      assignedUserId?: string;
    },
    files: Express.Multer.File[] = []
  ) {
    const start = new Date(data.startDate);
    const due = new Date(data.dueDate);

    if (due < start) {
      throw new Error('Due Date cannot be earlier than Start Date');
    }

    let assignedUser = null;
    if (data.assignedUserId) {
      assignedUser = await userRepository.findById(data.assignedUserId);
      if (!assignedUser) {
        throw new Error('Assigned employee not found');
      }
    }

    const task = await taskRepository.create({
      title: data.title,
      description: data.description,
      priority: data.priority,
      status: 'PENDING',
      startDate: start,
      dueDate: due,
      assignedUserId: data.assignedUserId || null,
    });

    // Handle file attachments
    if (files && files.length > 0) {
      for (const file of files) {
        await taskRepository.createAttachment({
          taskId: task.id,
          fileName: file.originalname,
          filePath: file.path,
          fileType: file.mimetype,
          fileSize: file.size,
        });
      }
    }

    // Trigger Notification & Email
    if (assignedUser) {
      const message = `You have been assigned a new task: "${task.title}"`;
      await notificationService.createNotification(
        assignedUser.id,
        'Task Assigned',
        message,
        'TASK_ASSIGNED'
      );

      await mailService.sendTaskAssignedEmail(
        assignedUser.email,
        assignedUser.name,
        task.title,
        task.dueDate
      );
    }

    return taskRepository.findById(task.id);
  }

  async updateTask(
    id: string,
    data: {
      title?: string;
      description?: string;
      priority?: string;
      status?: string;
      startDate?: string;
      dueDate?: string;
      assignedUserId?: string;
    },
    currentUser: { id: string; role: string },
    files: Express.Multer.File[] = []
  ) {
    const task = await taskRepository.findById(id);
    if (!task) {
      throw new Error('Task not found');
    }

    // Enforcement: Employees only access their own tasks
    if (currentUser.role === 'EMPLOYEE' && task.assignedUserId !== currentUser.id) {
      throw new Error('Access denied. You can only update tasks assigned to you.');
    }

    // Enforcement: Completed tasks cannot be edited
    if (task.status === 'COMPLETED') {
      throw new Error('Completed tasks cannot be modified.');
    }

    const updateData: any = {};

    if (currentUser.role === 'ADMIN') {
      if (data.title) updateData.title = data.title;
      if (data.description) updateData.description = data.description;
      if (data.priority) updateData.priority = data.priority;
      if (data.assignedUserId) {
        if (data.assignedUserId !== task.assignedUserId) {
          const newAssignee = await userRepository.findById(data.assignedUserId);
          if (!newAssignee) throw new Error('Assigned employee not found');

          updateData.assignedUserId = data.assignedUserId;

          // Notify new assignee
          await notificationService.createNotification(
            newAssignee.id,
            'Task Assigned',
            `You have been assigned a new task: "${data.title || task.title}"`,
            'TASK_ASSIGNED'
          );
          await mailService.sendTaskAssignedEmail(
            newAssignee.email,
            newAssignee.name,
            data.title || task.title,
            new Date(data.dueDate || task.dueDate)
          );
        }
      }

      if (data.startDate || data.dueDate) {
        const start = new Date(data.startDate || task.startDate);
        const due = new Date(data.dueDate || task.dueDate);
        if (due < start) {
          throw new Error('Due Date cannot be earlier than Start Date');
        }
        if (data.startDate) updateData.startDate = start;
        if (data.dueDate) updateData.dueDate = due;
      }
    }

    // Employees and Admins can update status
    if (data.status) {
      const allowedStatuses = ['PENDING', 'IN_PROGRESS', 'COMPLETED'];
      if (!allowedStatuses.includes(data.status)) {
        throw new Error('Invalid status option');
      }
      updateData.status = data.status;

      // Handle Task Completed actions
      if (data.status === 'COMPLETED' && task.status !== 'COMPLETED') {
        // Find assigned user name
        const employeeName = task.assignedUser?.name || 'An Employee';

        // Notify Admins
        const admins = await userRepository.findAll({ sortBy: 'name', sortOrder: 'asc' });
        const activeAdmins = admins.filter((a) => a.role.name === 'ADMIN' && a.status === 'ACTIVE');

        for (const admin of activeAdmins) {
          await notificationService.createNotification(
            admin.id,
            'Task Completed',
            `${employeeName} has completed the task: "${task.title}"`,
            'TASK_COMPLETED'
          );
          await mailService.sendTaskCompletedEmail(
            admin.email,
            admin.name,
            employeeName,
            task.title
          );
        }
      }
    }

    // Update DB
    await taskRepository.update(id, updateData);

    // Handle new attachments
    if (files && files.length > 0) {
      for (const file of files) {
        await taskRepository.createAttachment({
          taskId: id,
          fileName: file.originalname,
          filePath: file.path,
          fileType: file.mimetype,
          fileSize: file.size,
        });
      }
    }

    return taskRepository.findById(id);
  }

  async deleteTask(id: string) {
    const task = await taskRepository.findById(id);
    if (!task) {
      throw new Error('Task not found');
    }

    // Clean up physical attachments first
    for (const attachment of task.attachments) {
      await fileService.deletePhysicalFile(attachment.filePath);
    }

    await taskRepository.delete(id);
    return { success: true };
  }

  async getTaskById(id: string, currentUser: { id: string; role: string }) {
    const task = await taskRepository.findById(id);
    if (!task) {
      throw new Error('Task not found');
    }

    if (currentUser.role === 'EMPLOYEE' && task.assignedUserId !== currentUser.id) {
      throw new Error('Access denied. You cannot view this task.');
    }

    return task;
  }

  async listTasks(
    options: {
      search?: string;
      status?: string;
      priority?: string;
      assignedUserId?: string;
      page?: number;
      limit?: number;
      sortBy?: string;
      sortOrder?: 'asc' | 'desc';
    },
    currentUser: { id: string; role: string }
  ) {
    const page = options.page || 1;
    const limit = options.limit || 10;
    const skip = (page - 1) * limit;

    const queryFilters: any = { ...options, skip, take: limit };

    // Employees only access their own tasks
    if (currentUser.role === 'EMPLOYEE') {
      queryFilters.assignedUserId = currentUser.id;
    }

    const tasks = await taskRepository.findAll(queryFilters);
    const total = await taskRepository.count(queryFilters);

    return {
      data: tasks,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async deleteAttachment(attachmentId: string, currentUser: { id: string; role: string }) {
    const attachment = await taskRepository.findAttachmentById(attachmentId);
    if (!attachment) {
      throw new Error('Attachment not found');
    }

    const task = await taskRepository.findById(attachment.taskId);
    if (!task) {
      throw new Error('Associated task not found');
    }

    // Employees only access their own tasks
    if (currentUser.role === 'EMPLOYEE' && task.assignedUserId !== currentUser.id) {
      throw new Error('Access denied.');
    }

    if (task.status === 'COMPLETED') {
      throw new Error('Cannot delete attachments of completed tasks.');
    }

    await fileService.deletePhysicalFile(attachment.filePath);
    await taskRepository.deleteAttachment(attachmentId);

    return { success: true };
  }

  async getDashboardStats(currentUser: { id: string; role: string }) {
    if (currentUser.role === 'ADMIN') {
      const dbStats = await taskRepository.getAdminStats();
      const summaryStats = await taskRepository.getDashboardStats();
      const employees = await userRepository.findAll({ sortBy: 'name', sortOrder: 'asc' });
      const recentEmployees = employees
        .map((e) => ({ id: e.id, name: e.name, email: e.email, department: e.department, designation: e.designation, role: e.role.name, status: e.status, createdAt: e.createdAt }))
        .slice(0, 5);

      return {
        role: 'ADMIN',
        totalEmployees: employees.length,
        totalTasks: summaryStats.total,
        completedTasks: summaryStats.completed,
        pendingTasks: summaryStats.pending + summaryStats.inProgress,
        overdueTasks: summaryStats.overdue,
        recentTasks: summaryStats.recentTasks,
        recentEmployees,
        charts: dbStats,
      };
    } else {
      const summaryStats = await taskRepository.getDashboardStats(currentUser.id);
      return {
        role: 'EMPLOYEE',
        myTasks: summaryStats.total,
        completed: summaryStats.completed,
        pending: summaryStats.pending + summaryStats.inProgress,
        overdue: summaryStats.overdue,
        upcomingDue: summaryStats.upcomingDue,
        recentTasks: summaryStats.recentTasks,
      };
    }
  }

  // Cron-like task called daily to check tasks due tomorrow and email employees
  async checkAndNotifyDueTomorrow() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const startOfTomorrow = new Date(tomorrow.setHours(0, 0, 0, 0));
    const endOfTomorrow = new Date(tomorrow.setHours(23, 59, 59, 999));

    const tasksDueTomorrow = await prisma.task.findMany({
      where: {
        status: { in: ['PENDING', 'IN_PROGRESS'] },
        dueDate: {
          gte: startOfTomorrow,
          lte: endOfTomorrow,
        },
      },
      include: {
        assignedUser: true,
      },
    });

    for (const task of tasksDueTomorrow) {
      if (task.assignedUser) {
        const message = `Reminder: Your assigned task "${task.title}" is due tomorrow.`;
        await notificationService.createNotification(
          task.assignedUser.id,
          'Task Due Tomorrow',
          message,
          'TASK_DUE_TOMORROW'
        );

        await mailService.sendTaskDueTomorrowEmail(
          task.assignedUser.email,
          task.assignedUser.name,
          task.title,
          task.dueDate
        );
      }
    }
  }
}
export const taskService = new TaskService();
import { prisma } from '../config/db';
