import { Router } from 'express';
import { employeesController } from '../controllers/employees';
import { createEmployeeValidator, updateEmployeeValidator } from '../validators/employees';
import { validateRequest } from '../middleware/validation';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/roles';

const router = Router();

// Apply auth guarding to all employee routes
router.use(authMiddleware);

// Admin-only operations
router.post(
  '/',
  requireRole(['ADMIN']),
  createEmployeeValidator,
  validateRequest,
  employeesController.createEmployee
);
router.put(
  '/:id',
  requireRole(['ADMIN']),
  updateEmployeeValidator,
  validateRequest,
  employeesController.updateEmployee
);
router.delete('/:id', requireRole(['ADMIN']), employeesController.deleteEmployee);
router.get('/', requireRole(['ADMIN']), employeesController.listEmployees);
router.get('/active', requireRole(['ADMIN']), employeesController.getActiveEmployees);
router.get('/:id', requireRole(['ADMIN']), employeesController.getEmployeeById);

export default router;
