import { Request, Response, NextFunction } from 'express';
import { taskService } from '../services/taskService';

export class TasksController {
  async createTask(req: Request, res: Response, next: NextFunction) {
    try {
      const files = req.files as Express.Multer.File[];
      const task = await taskService.createTask(req.body, files);
      return res.status(201).json({
        success: true,
        message: 'Task created successfully',
        data: task,
      });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  async updateTask(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const files = req.files as Express.Multer.File[];

      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }

      const task = await taskService.updateTask(id, req.body, req.user, files);
      return res.status(200).json({
        success: true,
        message: 'Task updated successfully',
        data: task,
      });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  async deleteTask(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await taskService.deleteTask(id);
      return res.status(200).json({
        success: true,
        message: 'Task deleted successfully',
      });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  async getTaskById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }

      const task = await taskService.getTaskById(id, req.user);
      return res.status(200).json({
        success: true,
        data: task,
      });
    } catch (error: any) {
      return res.status(404).json({ success: false, message: error.message });
    }
  }

  async listTasks(req: Request, res: Response, next: NextFunction) {
    try {
      const { search, status, priority, assignedUserId, page, limit, sortBy, sortOrder } = req.query;

      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }

      const result = await taskService.listTasks(
        {
          search: search as string,
          status: status as string,
          priority: priority as string,
          assignedUserId: assignedUserId as string,
          page: page ? parseInt(page as string, 10) : 1,
          limit: limit ? parseInt(limit as string, 10) : 10,
          sortBy: sortBy as string,
          sortOrder: sortOrder as 'asc' | 'desc',
        },
        req.user
      );

      return res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error: any) {
      next(error);
    }
  }

  async deleteAttachment(req: Request, res: Response, next: NextFunction) {
    try {
      const { attachmentId } = req.params;
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }

      await taskService.deleteAttachment(attachmentId, req.user);
      return res.status(200).json({
        success: true,
        message: 'Attachment deleted successfully',
      });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  async getDashboardStats(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }
      const stats = await taskService.getDashboardStats(req.user);
      return res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error: any) {
      next(error);
    }
  }
}
export const tasksController = new TasksController();
