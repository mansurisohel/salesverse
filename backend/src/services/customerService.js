import Customer from '../models/Customer.js';
import Deal from '../models/Deal.js';
import { AppError } from '../utils/AppError.js';

export const getCustomers = async (organizationId, query) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 20;
  const skip = (page - 1) * limit;
  const sortField = query.sortBy || 'createdAt';
  const sortOrder = query.order === 'asc' ? 1 : -1;

  const filter = { organizationId, isDeleted: false };
  if (query.status) filter.status = query.status;
  if (query.assignedTo) filter.assignedTo = query.assignedTo;
  if (query.search) filter.$text = { $search: query.search };

  const [customers, total] = await Promise.all([
    Customer.find(filter)
      .populate('assignedTo', 'firstName lastName avatar')
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(limit)
      .lean(),
    Customer.countDocuments(filter),
  ]);

  return { customers, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
};

export const getCustomerById = async (organizationId, customerId) => {
  const customer = await Customer.findOne({ _id: customerId, organizationId, isDeleted: false })
    .populate('assignedTo', 'firstName lastName avatar email')
    .populate('createdBy', 'firstName lastName')
    .populate('convertedFromLead');
  if (!customer) throw new AppError('Customer not found.', 404);
  return customer;
};

export const createCustomer = async (organizationId, userId, data) => {
  const existing = await Customer.findOne({ organizationId, email: data.email, isDeleted: false });
  if (existing) throw new AppError('A customer with this email already exists.', 409);
  const customer = await Customer.create({ ...data, organizationId, createdBy: userId });
  return customer;
};

export const updateCustomer = async (organizationId, customerId, data) => {
  const customer = await Customer.findOneAndUpdate(
    { _id: customerId, organizationId, isDeleted: false },
    { $set: data },
    { new: true, runValidators: true }
  ).populate('assignedTo', 'firstName lastName avatar');
  if (!customer) throw new AppError('Customer not found.', 404);
  return customer;
};

export const deleteCustomer = async (organizationId, customerId) => {
  const customer = await Customer.findOneAndUpdate(
    { _id: customerId, organizationId, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true }
  );
  if (!customer) throw new AppError('Customer not found.', 404);
  return customer;
};

export const getCustomerTimeline = async (organizationId, customerId) => {
  const customer = await Customer.findOne({ _id: customerId, organizationId, isDeleted: false });
  if (!customer) throw new AppError('Customer not found.', 404);

  const deals = await Deal.find({ customerId, organizationId, isDeleted: false })
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();

  return { customer, deals };
};

export const getCustomerStats = async (organizationId) => {
  const stats = await Customer.aggregate([
    { $match: { organizationId, isDeleted: false } },
    { $group: { _id: '$status', count: { $sum: 1 }, totalSpend: { $sum: '$totalSpend' } } },
  ]);
  return stats;
};
