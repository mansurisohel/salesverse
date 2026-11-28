import Deal from '../models/Deal.js';
import { AppError } from '../utils/AppError.js';

export const getDeals = async (organizationId, query) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 50;
  const skip = (page - 1) * limit;

  const filter = { organizationId, isDeleted: false };
  if (query.stage) filter.stage = query.stage;
  if (query.customerId) filter.customerId = query.customerId;
  if (query.assignedTo) filter.assignedTo = query.assignedTo;

  const [deals, total] = await Promise.all([
    Deal.find(filter)
      .populate('customerId', 'firstName lastName company avatar')
      .populate('assignedTo', 'firstName lastName avatar')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Deal.countDocuments(filter),
  ]);

  return { deals, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
};

export const getPipelineView = async (organizationId) => {
  const stages = ['prospecting', 'qualification', 'proposal', 'negotiation', 'closed_won', 'closed_lost'];

  const dealsByStage = await Deal.aggregate([
    { $match: { organizationId, isDeleted: false } },
    {
      $group: {
        _id: '$stage',
        count: { $sum: 1 },
        totalValue: { $sum: '$value' },
        deals: { $push: '$$ROOT' },
      },
    },
  ]);

  const pipeline = {};
  stages.forEach((stage) => {
    const stageData = dealsByStage.find((d) => d._id === stage);
    pipeline[stage] = {
      count: stageData?.count || 0,
      totalValue: stageData?.totalValue || 0,
      deals: stageData?.deals || [],
    };
  });

  return pipeline;
};

export const createDeal = async (organizationId, userId, data) => {
  const deal = await Deal.create({
    ...data,
    organizationId,
    createdBy: userId,
    stageHistory: [{ stage: data.stage || 'prospecting', changedBy: userId }],
  });
  return deal.populate([
    { path: 'customerId', select: 'firstName lastName company' },
    { path: 'assignedTo', select: 'firstName lastName avatar' },
  ]);
};

export const updateDeal = async (organizationId, dealId, userId, data) => {
  const existing = await Deal.findOne({ _id: dealId, organizationId, isDeleted: false });
  if (!existing) throw new AppError('Deal not found.', 404);

  if (data.stage && data.stage !== existing.stage) {
    data.$push = { stageHistory: { stage: data.stage, changedBy: userId } };
  }

  const deal = await Deal.findOneAndUpdate(
    { _id: dealId, organizationId },
    data,
    { new: true, runValidators: true }
  ).populate([
    { path: 'customerId', select: 'firstName lastName company' },
    { path: 'assignedTo', select: 'firstName lastName avatar' },
  ]);
  return deal;
};

export const deleteDeal = async (organizationId, dealId) => {
  const deal = await Deal.findOneAndUpdate(
    { _id: dealId, organizationId, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true }
  );
  if (!deal) throw new AppError('Deal not found.', 404);
  return deal;
};

export const getDealStats = async (organizationId) => {
  const stats = await Deal.aggregate([
    { $match: { organizationId, isDeleted: false } },
    {
      $group: {
        _id: '$stage',
        count: { $sum: 1 },
        totalValue: { $sum: '$value' },
        avgValue: { $avg: '$value' },
        avgProbability: { $avg: '$probability' },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const monthlyRevenue = await Deal.aggregate([
    {
      $match: {
        organizationId,
        isDeleted: false,
        stage: 'closed_won',
        actualCloseDate: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) },
      },
    },
    {
      $group: {
        _id: { year: { $year: '$actualCloseDate' }, month: { $month: '$actualCloseDate' } },
        revenue: { $sum: '$value' },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  return { stageStats: stats, monthlyRevenue };
};
