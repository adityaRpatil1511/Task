import { Router } from 'express';
import { authController } from '../controllers/auth';
import { registerValidator, loginValidator } from '../validators/auth';
import { validateRequest } from '../middleware/validation';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.post('/register', registerValidator, validateRequest, authController.register);
router.post('/login', loginValidator, validateRequest, authController.login);
router.post('/logout', authMiddleware, authController.logout);
router.post('/refresh', authController.refresh);
router.get('/me', authMiddleware, authController.getMe);

export default router;
