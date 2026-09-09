import { prisma } from '../config/db';
import { createObjectCsvStringifier } from 'csv-writer';
import ExcelJS from 'exceljs';
import { taskRepository } from '../repositories/taskRepository';

export class ReportService {
  async getCompletedTasksReport() {
    await taskRepository.updateOverdueTasks();
    return prisma.task.findMany({
      where: { status: 'COMPLETED' },
      include: {
        assignedUser: {
          select: { id: true, name: true, email: true, department: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getPendingTasksReport() {
    await taskRepository.updateOverdueTasks();
    return prisma.task.findMany({
      where: {
        status: { in: ['PENDING', 'IN_PROGRESS', 'OVERDUE'] },
      },
      include: {
        assignedUser: {
          select: { id: true, name: true, email: true, department: true },
        },
      },
      orderBy: { dueDate: 'asc' },
    });
  }

  async getEmployeeWiseReport() {
    await taskRepository.updateOverdueTasks();
    const employees = await prisma.user.findMany({
      where: {
        role: { name: 'EMPLOYEE' },
      },
      select: {
        id: true,
        name: true,
        email: true,
        department: true,
        designation: true,
        status: true,
        tasks: {
          select: {
            id: true,
            title: true,
            status: true,
            priority: true,
            dueDate: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    return employees.map((emp) => {
      const total = emp.tasks.length;
      const completed = emp.tasks.filter((t) => t.status === 'COMPLETED').length;
      const pending = emp.tasks.filter((t) => t.status === 'PENDING').length;
      const inProgress = emp.tasks.filter((t) => t.status === 'IN_PROGRESS').length;
      const overdue = emp.tasks.filter((t) => t.status === 'OVERDUE').length;

      return {
        employeeId: emp.id,
        name: emp.name,
        email: emp.email,
        department: emp.department || 'N/A',
        designation: emp.designation || 'N/A',
        status: emp.status,
        stats: {
          total,
          completed,
          pending: pending + inProgress,
          overdue,
        },
        tasks: emp.tasks,
      };
    });
  }

  async exportToCSV(statusFilter?: string): Promise<string> {
    await taskRepository.updateOverdueTasks();
    const where: any = {};
    if (statusFilter) {
      if (statusFilter === 'pending') {
        where.status = { in: ['PENDING', 'IN_PROGRESS', 'OVERDUE'] };
      } else if (statusFilter === 'completed') {
        where.status = 'COMPLETED';
      }
    }

    const tasks = await prisma.task.findMany({
      where,
      include: {
        assignedUser: {
          select: { name: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const csvStringifier = createObjectCsvStringifier({
      header: [
        { id: 'id', title: 'Task ID' },
        { id: 'title', title: 'Title' },
        { id: 'description', title: 'Description' },
        { id: 'status', title: 'Status' },
        { id: 'priority', title: 'Priority' },
        { id: 'startDate', title: 'Start Date' },
        { id: 'dueDate', title: 'Due Date' },
        { id: 'assigneeName', title: 'Assigned Employee' },
        { id: 'assigneeEmail', title: 'Employee Email' },
        { id: 'createdAt', title: 'Created At' },
      ],
    });

    const data = tasks.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description.replace(/\n/g, ' '),
      status: t.status,
      priority: t.priority,
      startDate: t.startDate.toISOString().split('T')[0],
      dueDate: t.dueDate.toISOString().split('T')[0],
      assigneeName: t.assignedUser?.name || 'Unassigned',
      assigneeEmail: t.assignedUser?.email || 'N/A',
      createdAt: t.createdAt.toISOString().split('T')[0],
    }));

    return csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(data);
  }

  async exportToExcel(statusFilter?: string): Promise<Buffer> {
    await taskRepository.updateOverdueTasks();
    const where: any = {};
    if (statusFilter) {
      if (statusFilter === 'pending') {
        where.status = { in: ['PENDING', 'IN_PROGRESS', 'OVERDUE'] };
      } else if (statusFilter === 'completed') {
        where.status = 'COMPLETED';
      }
    }

    const tasks = await prisma.task.findMany({
      where,
      include: {
        assignedUser: {
          select: { name: true, email: true, department: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Tasks Report');

    // Title Block
    worksheet.mergeCells('A1:J1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value = 'Employee Tasks Report';
    titleCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FFFFFF' } };
    titleCell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '4F46E5' }, // Indigo-600 color
    };
    titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getRow(1).height = 40;

    // Blank row
    worksheet.addRow([]);

    // Headers
    const headers = [
      'Task ID',
      'Title',
      'Description',
      'Status',
      'Priority',
      'Start Date',
      'Due Date',
      'Assigned Employee',
      'Department',
      'Created At',
    ];
    const headerRow = worksheet.addRow(headers);
    headerRow.height = 24;
    headerRow.eachCell((cell) => {
      cell.font = { name: 'Arial', size: 11, bold: true, color: { argb: '1F2937' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E5E7EB' }, // Gray-200
      };
      cell.border = {
        bottom: { style: 'medium', color: { argb: '9CA3AF' } },
      };
      cell.alignment = { vertical: 'middle' };
    });

    // Data rows
    tasks.forEach((t) => {
      const row = worksheet.addRow([
        t.id,
        t.title,
        t.description,
        t.status,
        t.priority,
        t.startDate.toISOString().split('T')[0],
        t.dueDate.toISOString().split('T')[0],
        t.assignedUser?.name || 'Unassigned',
        t.assignedUser?.department || 'N/A',
        t.createdAt.toISOString().split('T')[0],
      ]);
      row.height = 20;
      row.eachCell((cell) => {
        cell.font = { name: 'Arial', size: 10 };
        cell.alignment = { vertical: 'middle' };
      });
    });

    // Formatting widths
    worksheet.columns.forEach((column, i) => {
      let maxLen = 0;
      column.eachCell?.({ includeEmpty: true }, (cell) => {
        const val = cell.value ? cell.value.toString() : '';
        if (val.length > maxLen) {
          maxLen = val.length;
        }
      });
      column.width = Math.min(Math.max(maxLen + 4, 12), 40); // bounds between 12 and 40 chars
    });

    return Buffer.from(await workbook.xlsx.writeBuffer());
  }
}
export const reportService = new ReportService();
