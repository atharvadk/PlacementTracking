import Company from '../models/Company.js';

export const getDashboardStats = async (req, res) => {
  const userId = req.user.id;
  const now = new Date();
  const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [
    totalCompanies,
    activeDrives,
    rejectedDrives,
    selectedDrives,
    upcomingThisWeek,
    clearedRoundsCount,
    pendingRoundsCount,
    recentCompanies
  ] = await Promise.all([
    Company.countDocuments({ userId }),
    Company.countDocuments({ userId, status: 'active' }),
    Company.countDocuments({ userId, status: 'rejected' }),
    Company.countDocuments({ userId, status: 'selected' }),
    Company.countDocuments({
      userId,
      status: 'active',
      driveDate: { $gte: now, $lte: weekFromNow }
    }),
    Company.aggregate([
      { $match: { userId: req.user._id } },
      { $unwind: '$rounds' },
      { $match: { 'rounds.status': 'cleared' } },
      { $count: 'total' }
    ]),
    Company.aggregate([
      { $match: { userId: req.user._id, status: 'active' } },
      { $unwind: '$rounds' },
      { $match: { 'rounds.status': 'pending' } },
      { $count: 'total' }
    ]),
    Company.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name type status driveDate createdAt')
      .lean()
  ]);

  const stats = {
    totalCompanies,
    activeDrives,
    rejectedDrives,
    selectedDrives,
    upcomingThisWeek,
    clearedRounds: clearedRoundsCount[0]?.total || 0,
    pendingRounds: pendingRoundsCount[0]?.total || 0,
    recentCompanies
  };

  res.json({ stats });
};

export const getRecentActivity = async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const companies = await Company.find({ userId: req.user.id })
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .select('name type status driveDate updatedAt rounds')
    .lean();

  const activities = companies.flatMap(company => {
    const acts = [];

    if (company.status !== 'active') {
      acts.push({
        type: 'status_change',
        company: company.name,
        companyId: company._id,
        status: company.status,
        date: company.updatedAt
      });
    }

    company.rounds?.forEach(round => {
      if (round.status !== 'pending') {
        acts.push({
          type: 'round_update',
          company: company.name,
          companyId: company._id,
          round: round.name,
          roundType: round.type,
          status: round.status,
          date: round.clearedAt || round.updatedAt
        });
      }
    });

    if (company.driveDate) {
      acts.push({
        type: 'drive_scheduled',
        company: company.name,
        companyId: company._id,
        date: company.driveDate,
        updatedAt: company.updatedAt
      });
    }

    return acts;
  });

  activities.sort((a, b) => new Date(b.date) - new Date(a.date));

  res.json({
    activities: activities.slice(0, parseInt(limit)),
    hasMore: activities.length > parseInt(limit)
  });
};