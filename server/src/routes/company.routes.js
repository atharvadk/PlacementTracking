import express from 'express';
import { protect } from '../middleware/auth.js';
import {
  createCompanyValidation,
  updateCompanyValidation,
  addRoundValidation,
  updateRoundValidation,
  companyIdValidation,
  companyListQueryValidation
} from '../middleware/validate.js';
import {
  getCompanies,
  getCompany,
  createCompany,
  updateCompany,
  deleteCompany,
  addRound,
  updateRound,
  deleteRound,
  updateRoundStatus,
  getUpcomingDrives
} from '../controllers/company.controller.js';
import { catchAsync } from '../middleware/errorHandler.js';

const router = express.Router();

router.use(protect);

router.get('/', companyListQueryValidation, catchAsync(getCompanies));
router.get('/upcoming', catchAsync(getUpcomingDrives));
router.post('/', createCompanyValidation, catchAsync(createCompany));
router.get('/:id', companyIdValidation, catchAsync(getCompany));
router.patch('/:id', updateCompanyValidation, catchAsync(updateCompany));
router.delete('/:id', companyIdValidation, catchAsync(deleteCompany));

router.post('/:id/rounds', addRoundValidation, catchAsync(addRound));
router.patch('/:id/rounds/:roundId', updateRoundValidation, catchAsync(updateRound));
router.delete('/:id/rounds/:roundId', companyIdValidation, catchAsync(deleteRound));
router.patch('/:id/rounds/:roundId/status', companyIdValidation, catchAsync(updateRoundStatus));

export default router;