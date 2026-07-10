import { Router } from 'express';
import { tasksController } from '../controllers/tasks';
import { createTaskValidator, updateTaskValidator } from '../validators/tasks';
import { validateRequest } from '../middleware/validation';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/roles';
import { upload } from '../middleware/upload';

const router = Router();

// Apply auth to all task routes
router.use(authMiddleware);

router.get('/', tasksController.listTasks);
router.get('/stats', tasksController.getDashboardStats);
router.get('/:id', tasksController.getTaskById);

// Admin-only creation and deletion
router.post(
  '/',
  requireRole(['ADMIN']),
  upload.array('attachments', 5),
  createTaskValidator,
  validateRequest,
  tasksController.createTask
);
router.delete('/:id', requireRole(['ADMIN']), tasksController.deleteTask);

// Update is open to assignee (status updates) and admins (full updates)
router.put(
  '/:id',
  upload.array('attachments', 5),
  updateTaskValidator,
  validateRequest,
  tasksController.updateTask
);

// Delete attachment
router.delete('/attachments/:attachmentId', tasksController.deleteAttachment);

export default router;
