import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/token';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authorization token required' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    req.user = {
      id: decoded.userId,
      role: decoded.role,
    };

    next();
  } catch (error: any) {
    console.error('Auth middleware token validation error:', error.message);
    return res.status(401).json({ message: 'Invalid or expired access token' });
  }
};
