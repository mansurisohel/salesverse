import Deal from '../models/Deal.js';
import { AppError } from '../utils/AppError.js';

export const getPipelineView = async (req, res, next) => {
  try {
    const deals = await Deal.find({ organizationId: req.organizationId, isDeleted: false })
      .populate('customerId', 'firstName lastName company email')
      .populate('assignedTo', 'firstName lastName')
      .sort({ updatedAt: -1 }).lean();
    res.status(200).json({ status: 'success', data: { deals } });
  } catch (err) { next(err); }
};

export const getDeals = async (req, res, next) => {
  try {
    const page  = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const filter = { organizationId: req.organizationId, isDeleted: false };
    if (req.query.stage) filter.stage = req.query.stage;
    const [deals, total] = await Promise.all([
      Deal.find(filter).populate('customerId','firstName lastName company').sort({ createdAt: -1 }).skip((page-1)*limit).limit(limit).lean(),
      Deal.countDocuments(filter),
    ]);
    res.status(200).json({ status: 'success', data: { deals, pagination: { page, limit, total } } });
  } catch (err) { next(err); }
};

export const createDeal = async (req, res, next) => {
  try {
    const deal = await Deal.create({ ...req.body, organizationId: req.organizationId, createdBy: req.user._id });
    const populated = await deal.populate('customerId', 'firstName lastName company');
    res.status(201).json({ status: 'success', data: { deal: populated } });
  } catch (err) { next(err); }
};

export const updateDeal = async (req, res, next) => {
  try {
    const update = { ...req.body };
    if (req.body.stage === 'closed_won' && !req.body.actualCloseDate) update.actualCloseDate = new Date();
    const deal = await Deal.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.organizationId, isDeleted: false },
      { $set: update }, { new: true, runValidators: true }
    ).populate('customerId', 'firstName lastName company');
    if (!deal) return next(new AppError('Deal not found.', 404));
    res.status(200).json({ status: 'success', data: { deal } });
  } catch (err) { next(err); }
};

export const deleteDeal = async (req, res, next) => {
  try {
    const deal = await Deal.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.organizationId },
      { isDeleted: true, deletedAt: new Date() }, { new: true }
    );
    if (!deal) return next(new AppError('Deal not found.', 404));
    res.status(200).json({ status: 'success', message: 'Deal deleted.' });
  } catch (err) { next(err); }
};

export const getDealStats = async (req, res, next) => {
  try {
    const stats = await Deal.aggregate([
      { $match: { organizationId: req.organizationId, isDeleted: false } },
      { $group: { _id: '$stage', count: { $sum: 1 }, totalValue: { $sum: '$value' }, avgProbability: { $avg: '$probability' } } },
      { $sort: { totalValue: -1 } },
    ]);
    const pipeline = await Deal.aggregate([
      { $match: { organizationId: req.organizationId, isDeleted: false, stage: { $nin: ['closed_won','closed_lost'] } } },
      { $group: { _id: null, total: { $sum: '$value' }, count: { $sum: 1 } } },
    ]);
    res.status(200).json({ status: 'success', data: { stats, pipeline: pipeline[0] || { total: 0, count: 0 } } });
  } catch (err) { next(err); }
};
