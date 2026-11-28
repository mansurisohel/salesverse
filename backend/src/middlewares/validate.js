import { body, param, query, validationResult } from 'express-validator';
import { AppError } from '../utils/AppError.js';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => e.msg).join(', ');
    return next(new AppError(messages, 422));
  }
  next();
};

// ── Auth validators ─────────────────────────────────────────────────
export const registerValidator = [
  body('orgName').trim().notEmpty().withMessage('Organization name is required').isLength({ max: 100 }),
  body('firstName').trim().notEmpty().withMessage('First name is required').isLength({ max: 50 }),
  body('lastName').trim().notEmpty().withMessage('Last name is required').isLength({ max: 50 }),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  validate,
];

export const loginValidator = [
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
];

export const updateProfileValidator = [
  body('firstName').optional().trim().notEmpty().isLength({ max: 50 }),
  body('lastName').optional().trim().notEmpty().isLength({ max: 50 }),
  body('phone').optional().trim(),
  body('title').optional().trim().isLength({ max: 100 }),
  validate,
];

export const changePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
  body('confirmPassword').custom((val, { req }) => {
    if (val !== req.body.newPassword) throw new Error('Passwords do not match');
    return true;
  }),
  validate,
];

// ── Lead validators ────────────────────────────────────────────────
export const leadValidator = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('status').optional().isIn(['new', 'contacted', 'qualified', 'unqualified', 'converted', 'lost']),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('estimatedValue').optional().isNumeric().withMessage('Estimated value must be a number'),
  validate,
];

// ── Customer validators ────────────────────────────────────────────
export const customerValidator = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('status').optional().isIn(['active', 'inactive', 'churned', 'vip']),
  validate,
];

// ── Deal validators ────────────────────────────────────────────────
export const dealValidator = [
  body('title').trim().notEmpty().withMessage('Deal title is required'),
  body('value').isNumeric().withMessage('Deal value must be a number').isFloat({ min: 0 }),
  body('customerId').notEmpty().withMessage('Customer ID is required'),
  body('stage').optional().isIn(['prospecting', 'qualification', 'proposal', 'negotiation', 'closed_won', 'closed_lost']),
  validate,
];

// ── Activity validators ────────────────────────────────────────────
export const activityValidator = [
  body('type').isIn(['call', 'meeting', 'email', 'note', 'follow_up', 'task']).withMessage('Valid activity type required'),
  body('title').trim().notEmpty().withMessage('Title is required'),
  validate,
];
