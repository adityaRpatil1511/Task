import { Router } from 'express';
import authRouter from './auth';
import employeesRouter from './employees';
import tasksRouter from './tasks';
import reportsRouter from './reports';
import notificationsRouter from './notifications';

const router = Router();

router.use('/auth', authRouter);
router.use('/employees', employeesRouter);
router.use('/tasks', tasksRouter);
router.use('/reports', reportsRouter);
router.use('/notifications', notificationsRouter);

export default router;
