import { Request, Response, NextFunction } from 'express';
import { notificationService } from '../services/notificationService';

export class NotificationsController {
  async getUserNotifications(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }
      const data = await notificationService.getUserNotifications(req.user.id);
      return res.status(200).json({ success: true, data });
    } catch (error: any) {
      next(error);
    }
  }

  async markAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }
      const result = await notificationService.markAsRead(id, req.user.id);
      return res.status(200).json({ success: true, ...result });
    } catch (error: any) {
      next(error);
    }
  }

  async markAllAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }
      const result = await notificationService.markAllAsRead(req.user.id);
      return res.status(200).json({ success: true, ...result });
    } catch (error: any) {
      next(error);
    }
  }

  async getUnreadCount(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }
      const result = await notificationService.getUnreadCount(req.user.id);
      return res.status(200).json({ success: true, data: result });
    } catch (error: any) {
      next(error);
    }
  }

  async deleteNotification(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }
      const result = await notificationService.deleteNotification(id, req.user.id);
      return res.status(200).json({ success: true, ...result });
    } catch (error: any) {
      next(error);
    }
  }
}
export const notificationsController = new NotificationsController();
