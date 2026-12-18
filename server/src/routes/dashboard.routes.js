import express from 'express';
import { protect } from '../middleware/auth.js';
import { dashboardQueryValidation } from '../middleware/validate.js';
import { getDashboardStats, getRecentActivity } from '../controllers/dashboard.controller.js';
import { catchAsync } from '../middleware/errorHandler.js';

const router = express.Router();

router.use(protect);

router.get('/stats', catchAsync(getDashboardStats));
router.get('/activity', dashboardQueryValidation, catchAsync(getRecentActivity));

export default router;