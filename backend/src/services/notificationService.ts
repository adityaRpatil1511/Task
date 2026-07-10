import { notificationRepository } from '../repositories/notificationRepository';

export class NotificationService {
  async createNotification(userId: string, title: string, message: string, type: string) {
    return notificationRepository.create({
      userId,
      title,
      message,
      type,
    });
  }

  async getUserNotifications(userId: string) {
    return notificationRepository.findByUser(userId);
  }

  async markAsRead(id: string, userId: string) {
    await notificationRepository.markAsRead(id, userId);
    return { success: true };
  }

  async markAllAsRead(userId: string) {
    await notificationRepository.markAllAsRead(userId);
    return { success: true };
  }

  async getUnreadCount(userId: string) {
    const count = await notificationRepository.countUnread(userId);
    return { count };
  }

  async deleteNotification(id: string, userId: string) {
    await notificationRepository.delete(id, userId);
    return { success: true };
  }
}
export const notificationService = new NotificationService();
