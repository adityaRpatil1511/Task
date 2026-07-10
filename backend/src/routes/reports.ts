import { Router } from 'express';
import { reportsController } from '../controllers/reports';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/roles';

const router = Router();

// Reports are restricted to Admin roles
router.use(authMiddleware);
router.use(requireRole(['ADMIN']));

router.get('/completed', reportsController.getCompletedReport);
router.get('/pending', reportsController.getPendingReport);
router.get('/employee', reportsController.getEmployeeReport);

router.get('/export/csv', reportsController.exportCSV);
router.get('/export/excel', reportsController.exportExcel);

export default router;
