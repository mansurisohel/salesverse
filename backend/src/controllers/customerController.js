import Customer from '../models/Customer.js';
import { AppError } from '../utils/AppError.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');


const buildFilter = (organizationId, query) => {
  const filter = { organizationId, isDeleted: false };
  if (query.lifecycleStage) filter.lifecycleStage = query.lifecycleStage;
  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ firstName: regex }, { lastName: regex }, { email: regex }, { company: regex }];
  }
  return filter;
};

export const getCustomers = async (req, res, next) => {
  try {
    const page  = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip  = (page - 1) * limit;
    const filter = buildFilter(req.organizationId, req.query);
    const [customers, total] = await Promise.all([
      Customer.find(filter)
        .populate('assignedTo', 'firstName lastName avatar')
        .sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Customer.countDocuments(filter),
    ]);
    res.status(200).json({ status: 'success', data: { customers, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
  } catch (err) { next(err); }
};

export const getCustomerById = async (req, res, next) => {
  try {
    const customer = await Customer.findOne({ _id: req.params.id, organizationId: req.organizationId, isDeleted: false })
      .populate('assignedTo', 'firstName lastName').populate('convertedFromLead');
    if (!customer) return next(new AppError('Customer not found.', 404));
    res.status(200).json({ status: 'success', data: { customer } });
  } catch (err) { next(err); }
};

export const createCustomer = async (req, res, next) => {
  try {
    const existing = await Customer.findOne({ organizationId: req.organizationId, email: req.body.email, isDeleted: false });
    if (existing) return next(new AppError('A customer with this email already exists.', 409));
    const customer = await Customer.create({ ...req.body, organizationId: req.organizationId, createdBy: req.user._id });
    res.status(201).json({ status: 'success', data: { customer } });
  } catch (err) { next(err); }
};

export const updateCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.organizationId, isDeleted: false },
      { $set: req.body }, { new: true, runValidators: true }
    );
    if (!customer) return next(new AppError('Customer not found.', 404));
    res.status(200).json({ status: 'success', data: { customer } });
  } catch (err) { next(err); }
};

export const deleteCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.organizationId },
      { isDeleted: true, deletedAt: new Date() }, { new: true }
    );
    if (!customer) return next(new AppError('Customer not found.', 404));
    res.status(200).json({ status: 'success', message: 'Customer deleted.' });
  } catch (err) { next(err); }
};

export const getCustomerTimeline = async (req, res, next) => {
  try {
    const Activity = (await import('../models/Activity.js')).default;
    const activities = await Activity.find({ customerId: req.params.id, organizationId: req.organizationId, isDeleted: false })
      .sort({ createdAt: -1 }).limit(50).populate('createdBy', 'firstName lastName').lean();
    res.status(200).json({ status: 'success', data: { activities } });
  } catch (err) { next(err); }
};

export const getCustomerStats = async (req, res, next) => {
  try {
    const stats = await Customer.aggregate([
      { $match: { organizationId: req.organizationId, isDeleted: false } },
      { $group: { _id: '$lifecycleStage', count: { $sum: 1 }, totalSpend: { $sum: '$totalSpend' } } },
    ]);
    res.status(200).json({ status: 'success', data: { stats } });
  } catch (err) { next(err); }
};
