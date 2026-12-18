import { body, param, query, validationResult } from 'express-validator';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: 'Validation failed', details: errors.array() });
  }
  next();
};

export const createCompanyValidation = [
  body('name').trim().notEmpty().withMessage('Company name is required').isLength({ max: 100 }),
  body('type').isIn(['oncampus', 'offcampus']).withMessage('Type must be oncampus or offcampus'),
  body('portalUrl').optional().isURL().withMessage('Invalid URL format'),
  body('driveDate').optional().isISO8601().withMessage('Invalid date format'),
  body('driveTime').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Time must be HH:mm'),
  body('timezone').optional().isString(),
  body('notes').optional().isString().trim(),
  validate
];

export const updateCompanyValidation = [
  param('id').isMongoId().withMessage('Invalid company ID'),
  body('name').optional().trim().notEmpty().isLength({ max: 100 }),
  body('type').optional().isIn(['oncampus', 'offcampus']),
  body('portalUrl').optional().isURL(),
  body('driveDate').optional().isISO8601(),
  body('driveTime').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('timezone').optional().isString(),
  body('status').optional().isIn(['active', 'rejected', 'selected']),
  body('notes').optional().isString().trim(),
  validate
];

export const addRoundValidation = [
  param('id').isMongoId().withMessage('Invalid company ID'),
  body('type').isIn(['test', 'technical', 'hr', 'gd', 'custom']).withMessage('Invalid round type'),
  body('name').trim().notEmpty().withMessage('Round name is required').isLength({ max: 100 }),
  body('date').optional().isISO8601().withMessage('Invalid date format'),
  body('time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Time must be HH:mm'),
  body('notes').optional().isString().trim(),
  body('order').optional().isInt({ min: 0 }),
  validate
];

export const updateRoundValidation = [
  param('id').isMongoId().withMessage('Invalid company ID'),
  param('roundId').isMongoId().withMessage('Invalid round ID'),
  body('type').optional().isIn(['test', 'technical', 'hr', 'gd', 'custom']),
  body('name').optional().trim().notEmpty().isLength({ max: 100 }),
  body('status').optional().isIn(['pending', 'cleared', 'failed']),
  body('date').optional().isISO8601(),
  body('time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  body('notes').optional().isString().trim(),
  body('order').optional().isInt({ min: 0 }),
  validate
];

export const companyIdValidation = [
  param('id').isMongoId().withMessage('Invalid company ID'),
  validate
];

export const dashboardQueryValidation = [
  query('status').optional().isIn(['active', 'rejected', 'selected']),
  query('type').optional().isIn(['oncampus', 'offcampus']),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 200 }),
  query('sort').optional().isIn(['createdAt', 'driveDate', 'name', 'updatedAt']),
  query('order').optional().isIn(['asc', 'desc']),
  validate
];