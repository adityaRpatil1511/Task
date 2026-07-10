import { Router } from 'express';
import { notificationsController } from '../controllers/notifications';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Apply auth to all notification paths
router.use(authMiddleware);

router.get('/', notificationsController.getUserNotifications);
router.get('/unread-count', notificationsController.getUnreadCount);
router.put('/read-all', notificationsController.markAllAsRead);
router.put('/:id/read', notificationsController.markAsRead);
router.delete('/:id', notificationsController.deleteNotification);

export default router;
