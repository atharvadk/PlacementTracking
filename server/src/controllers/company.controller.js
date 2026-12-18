import Company from '../models/Company.js';
import { syncCompanyToCalendar, removeCompanyFromCalendar } from '../services/calendar.service.js';
import { AppError } from '../middleware/errorHandler.js';

const buildQuery = (req) => {
  const { status, type, page = 1, limit = 20, sort = 'createdAt', order = 'desc' } = req.query;
  const query = { userId: req.user.id };

  if (status === 'inactive') {
    query.status = { $in: ['rejected', 'selected'] };
  } else if (status) {
    query.status = status;
  }
  if (type) query.type = type;

  const sortOrder = order === 'asc' ? 1 : -1;
  const sortObj = { [sort]: sortOrder };

  const skip = (parseInt(page) - 1) * parseInt(limit);

  return { query, skip, limit: parseInt(limit), sort: sortObj };
};

export const getCompanies = async (req, res) => {
  const { query, skip, limit, sort } = buildQuery(req);

  const [companies, total] = await Promise.all([
    Company.find(query).sort(sort).skip(skip).limit(limit).lean(),
    Company.countDocuments(query)
  ]);

  res.json({
    companies,
    pagination: {
      page: parseInt(req.query.page) || 1,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
};

export const getUpcomingDrives = async (req, res) => {
  const now = new Date();
  const companies = await Company.find({
    userId: req.user.id,
    status: 'active',
    driveDate: { $gte: now }
  })
    .sort({ driveDate: 1, driveTime: 1 })
    .limit(10)
    .lean();

  res.json({ companies });
};

export const getCompany = async (req, res) => {
  const company = await Company.findOne({ _id: req.params.id, userId: req.user.id });
  if (!company) throw new AppError('Company not found', 404);
  res.json({ company });
};

export const createCompany = async (req, res) => {
  const companyData = {
    ...req.body,
    userId: req.user.id,
    rounds: req.body.rounds || []
  };

  const company = new Company(companyData);
  await syncCompanyToCalendar(req.user, company);
  await company.save();

  res.status(201).json({ company });
};

export const updateCompany = async (req, res) => {
  const company = await Company.findOne({ _id: req.params.id, userId: req.user.id });
  if (!company) throw new AppError('Company not found', 404);

  const prevStatus = company.status;
  const prevDriveDate = company.driveDate?.getTime() ?? null;
  const prevDriveTime = company.driveTime || null;

  Object.assign(company, req.body);

  if (company.status === 'rejected' && prevStatus !== 'rejected') {
    await removeCompanyFromCalendar(req.user, company);
    company.archiveForRejection();
  } else if (company.status === 'selected' && prevStatus !== 'selected') {
    await removeCompanyFromCalendar(req.user, company);
    company.archiveForSelection();
  } else if (company.status === 'active') {
    if (
      (company.driveDate?.getTime() ?? null) !== prevDriveDate ||
      (company.driveTime || null) !== prevDriveTime
    ) {
      await syncCompanyToCalendar(req.user, company);
    }
  }

  await company.save();
  res.json({ company });
};

export const deleteCompany = async (req, res) => {
  const company = await Company.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!company) throw new AppError('Company not found', 404);

  if (company.calendarEventId) {
    await removeCompanyFromCalendar(req.user, company);
  }

  res.json({ message: 'Company deleted successfully' });
};

export const addRound = async (req, res) => {
  const company = await Company.findOne({ _id: req.params.id, userId: req.user.id });
  if (!company) throw new AppError('Company not found', 404);
  if (company.status !== 'active') throw new AppError('Cannot add rounds to non-active company', 400);

  const maxOrder = company.rounds.length > 0
    ? Math.max(...company.rounds.map(r => r.order))
    : -1;

  const round = {
    ...req.body,
    order: req.body.order ?? maxOrder + 1,
    status: 'pending'
  };

  company.rounds.push(round);
  await company.save();

  const newRound = company.rounds[company.rounds.length - 1];
  res.status(201).json({ round: newRound });
};

export const updateRound = async (req, res) => {
  const company = await Company.findOne({ _id: req.params.id, userId: req.user.id });
  if (!company) throw new AppError('Company not found', 404);
  if (company.status !== 'active') throw new AppError('Cannot update rounds for non-active company', 400);

  const round = company.rounds.id(req.params.roundId);
  if (!round) throw new AppError('Round not found', 404);

  Object.assign(round, req.body);
  await company.save();

  res.json({ round });
};

export const deleteRound = async (req, res) => {
  const company = await Company.findOne({ _id: req.params.id, userId: req.user.id });
  if (!company) throw new AppError('Company not found', 404);
  if (company.status !== 'active') throw new AppError('Cannot delete rounds for non-active company', 400);

  const round = company.rounds.id(req.params.roundId);
  if (!round) throw new AppError('Round not found', 404);

  round.deleteOne();
  await company.save();

  res.json({ message: 'Round deleted successfully' });
};

export const updateRoundStatus = async (req, res) => {
  const company = await Company.findOne({ _id: req.params.id, userId: req.user.id });
  if (!company) throw new AppError('Company not found', 404);
  if (company.status !== 'active') throw new AppError('Cannot update rounds for non-active company', 400);

  const round = company.rounds.id(req.params.roundId);
  if (!round) throw new AppError('Round not found', 404);

  const { status } = req.body;
  if (!['pending', 'cleared', 'failed'].includes(status)) {
    throw new AppError('Invalid status', 400);
  }

  round.status = status;
  if (status === 'cleared') {
    round.clearedAt = new Date();
  }

  await company.save();
  res.json({ round });
};