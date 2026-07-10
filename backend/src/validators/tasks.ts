import { body } from 'express-validator';

export const createTaskValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Task Title is required')
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),

  body('description')
    .trim()
    .notEmpty()
    .withMessage('Task Description is required'),

  body('priority')
    .trim()
    .notEmpty()
    .withMessage('Priority is required')
    .isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
    .withMessage('Priority must be LOW, MEDIUM, HIGH, or URGENT'),

  body('startDate')
    .notEmpty()
    .withMessage('Start Date is required')
    .isISO8601()
    .withMessage('Start Date must be a valid ISO8601 date'),

  body('dueDate')
    .notEmpty()
    .withMessage('Due Date is required')
    .isISO8601()
    .withMessage('Due Date must be a valid ISO8601 date')
    .custom((value, { req }) => {
      const start = new Date(req.body.startDate);
      const due = new Date(value);
      if (due < start) {
        throw new Error('Due Date cannot be earlier than Start Date');
      }
      return true;
    }),

  body('assignedUserId')
    .optional()
    .trim()
    .isUUID()
    .withMessage('Assigned User ID must be a valid UUID'),
];

export const updateTaskValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ max: 100 }),

  body('description')
    .optional()
    .trim(),

  body('priority')
    .optional()
    .trim()
    .isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
    .withMessage('Priority must be LOW, MEDIUM, HIGH, or URGENT'),

  body('startDate')
    .optional()
    .isISO8601(),

  body('dueDate')
    .optional()
    .isISO8601()
    .custom((value, { req }) => {
      if (req.body.startDate) {
        const start = new Date(req.body.startDate);
        const due = new Date(value);
        if (due < start) {
          throw new Error('Due Date cannot be earlier than Start Date');
        }
      }
      return true;
    }),

  body('status')
    .optional()
    .trim()
    .isIn(['PENDING', 'IN_PROGRESS', 'COMPLETED'])
    .withMessage('Status must be PENDING, IN_PROGRESS, or COMPLETED'),

  body('assignedUserId')
    .optional()
    .trim()
    .isUUID()
    .withMessage('Assigned User ID must be a valid UUID'),
];
