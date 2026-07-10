import { prisma } from '../config/db';
import { Prisma } from '@prisma/client';

export class TaskRepository {
  async updateOverdueTasks() {
    const now = new Date();
    await prisma.task.updateMany({
      where: {
        status: { in: ['PENDING', 'IN_PROGRESS'] },
        dueDate: { lt: now },
      },
      data: {
        status: 'OVERDUE',
      },
    });
  }

  async findById(id: string) {
    await this.updateOverdueTasks();
    return prisma.task.findUnique({
      where: { id },
      include: {
        assignedUser: {
          select: {
            id: true,
            name: true,
            email: true,
            department: true,
            designation: true,
          },
        },
        attachments: true,
      },
    });
  }

  async create(data: Prisma.TaskUncheckedCreateInput) {
    return prisma.task.create({
      data,
      include: {
        assignedUser: true,
        attachments: true,
      },
    });
  }

  async update(id: string, data: Prisma.TaskUncheckedUpdateInput) {
    return prisma.task.update({
      where: { id },
      data,
      include: {
        assignedUser: true,
        attachments: true,
      },
    });
  }

  async delete(id: string) {
    return prisma.task.delete({
      where: { id },
    });
  }

  async findAll(options: {
    search?: string;
    status?: string;
    priority?: string;
    assignedUserId?: string;
    skip?: number;
    take?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    await this.updateOverdueTasks();
    const where: Prisma.TaskWhereInput = {};

    if (options.status) {
      where.status = options.status;
    }
    if (options.priority) {
      where.priority = options.priority;
    }
    if (options.assignedUserId) {
      where.assignedUserId = options.assignedUserId;
    }
    if (options.search) {
      where.OR = [
        { title: { contains: options.search } },
        { description: { contains: options.search } },
      ];
    }

    const orderBy: Prisma.TaskOrderByWithRelationInput = {};
    if (options.sortBy) {
      if (options.sortBy === 'assignedUser') {
        orderBy.assignedUser = { name: options.sortOrder || 'asc' };
      } else {
        orderBy[options.sortBy as keyof Prisma.TaskOrderByWithRelationInput] = options.sortOrder || 'asc';
      }
    } else {
      orderBy.createdAt = 'desc';
    }

    return prisma.task.findMany({
      where,
      skip: options.skip,
      take: options.take,
      orderBy,
      include: {
        assignedUser: {
          select: {
            id: true,
            name: true,
            email: true,
            department: true,
            designation: true,
          },
        },
        attachments: true,
      },
    });
  }

  async count(options: {
    search?: string;
    status?: string;
    priority?: string;
    assignedUserId?: string;
  }) {
    const where: Prisma.TaskWhereInput = {};

    if (options.status) {
      where.status = options.status;
    }
    if (options.priority) {
      where.priority = options.priority;
    }
    if (options.assignedUserId) {
      where.assignedUserId = options.assignedUserId;
    }
    if (options.search) {
      where.OR = [
        { title: { contains: options.search } },
        { description: { contains: options.search } },
      ];
    }

    return prisma.task.count({ where });
  }

  async createAttachment(data: Prisma.AttachmentUncheckedCreateInput) {
    return prisma.attachment.create({
      data,
    });
  }

  async deleteAttachment(id: string) {
    return prisma.attachment.delete({
      where: { id },
    });
  }

  async findAttachmentById(id: string) {
    return prisma.attachment.findUnique({
      where: { id },
    });
  }

  async getDashboardStats(assignedUserId?: string) {
    await this.updateOverdueTasks();
    const where: Prisma.TaskWhereInput = assignedUserId ? { assignedUserId } : {};

    const total = await prisma.task.count({ where });
    const pending = await prisma.task.count({ where: { ...where, status: 'PENDING' } });
    const inProgress = await prisma.task.count({ where: { ...where, status: 'IN_PROGRESS' } });
    const completed = await prisma.task.count({ where: { ...where, status: 'COMPLETED' } });
    const overdue = await prisma.task.count({ where: { ...where, status: 'OVERDUE' } });

    // Upcoming due (due in the next 3 days, but not completed yet)
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
    const upcomingDue = await prisma.task.findMany({
      where: {
        ...where,
        status: { in: ['PENDING', 'IN_PROGRESS'] },
        dueDate: {
          gte: new Date(),
          lte: threeDaysFromNow,
        },
      },
      orderBy: { dueDate: 'asc' },
      take: 5,
      include: {
        assignedUser: {
          select: { id: true, name: true },
        },
      },
    });

    const recentTasks = await prisma.task.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        assignedUser: {
          select: { id: true, name: true },
        },
      },
    });

    return {
      total,
      pending,
      inProgress,
      completed,
      overdue,
      upcomingDue,
      recentTasks,
    };
  }

  async getAdminStats() {
    await this.updateOverdueTasks();
    const tasksByStatus = await prisma.task.groupBy({
      by: ['status'],
      _count: { id: true },
    });

    const tasksByPriority = await prisma.task.groupBy({
      by: ['priority'],
      _count: { id: true },
    });

    // Employee performance: completed vs total tasks for each employee
    const employees = await prisma.user.findMany({
      where: {
        role: { name: 'EMPLOYEE' },
      },
      select: {
        id: true,
        name: true,
        department: true,
        _count: {
          select: {
            tasks: true,
          },
        },
      },
    });

    const employeePerformance = await Promise.all(
      employees.map(async (emp) => {
        const completedTasksCount = await prisma.task.count({
          where: {
            assignedUserId: emp.id,
            status: 'COMPLETED',
          },
        });
        return {
          id: emp.id,
          name: emp.name,
          department: emp.department || 'N/A',
          totalTasks: emp._count.tasks,
          completedTasks: completedTasksCount,
          performanceRatio: emp._count.tasks > 0 ? (completedTasksCount / emp._count.tasks) * 100 : 0,
        };
      })
    );

    return {
      tasksByStatus: tasksByStatus.map((t) => ({ status: t.status, count: t._count.id })),
      tasksByPriority: tasksByPriority.map((t) => ({ priority: t.priority, count: t._count.id })),
      employeePerformance,
    };
  }
}
export const taskRepository = new TaskRepository();
