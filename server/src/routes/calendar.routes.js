import express from 'express';
import { protect } from '../middleware/auth.js';
import {
  getCalendarAccess,
  getCalendarEvents,
  getCalendarInfo,
  revokeCalendarAccess
} from '../controllers/calendar.controller.js';
import { catchAsync } from '../middleware/errorHandler.js';

const router = express.Router();

router.use(protect);

router.get('/access', catchAsync(getCalendarAccess));
router.delete('/access', catchAsync(revokeCalendarAccess));
router.get('/events', catchAsync(getCalendarEvents));
router.get('/info', catchAsync(getCalendarInfo));

export default router;