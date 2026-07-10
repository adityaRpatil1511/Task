import { body } from 'express-validator';

export const createEmployeeValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters long'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Must be a valid email address'),

  body('role')
    .trim()
    .notEmpty()
    .withMessage('Role is required')
    .isIn(['ADMIN', 'EMPLOYEE'])
    .withMessage('Role must be either ADMIN or EMPLOYEE'),

  body('department')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Department name must not exceed 50 characters'),

  body('designation')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Designation must not exceed 50 characters'),

  body('password')
    .optional()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/\d/)
    .withMessage('Password must contain at least one number'),
];

export const updateEmployeeValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters long'),

  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Must be a valid email address'),

  body('role')
    .optional()
    .trim()
    .isIn(['ADMIN', 'EMPLOYEE'])
    .withMessage('Role must be either ADMIN or EMPLOYEE'),

  body('department')
    .optional()
    .trim()
    .isLength({ max: 50 }),

  body('designation')
    .optional()
    .trim()
    .isLength({ max: 50 }),

  body('status')
    .optional()
    .trim()
    .isIn(['ACTIVE', 'INACTIVE'])
    .withMessage('Status must be either ACTIVE or INACTIVE'),

  body('password')
    .optional()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/\d/)
    .withMessage('Password must contain at least one number'),
];
