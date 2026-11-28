import Lead from '../models/Lead.js';
import { AppError } from '../utils/AppError.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');


const buildFilter = (organizationId, query) => {
  const filter = { organizationId, isDeleted: false };
  if (query.status) filter.status = query.status;
  if (query.assignedTo) filter.assignedTo = query.assignedTo;
  if (query.source) filter.source = query.source;
  if (query.priority) filter.priority = query.priority;
  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [
      { firstName: regex }, { lastName: regex },
      { email: regex }, { company: regex }, { phone: regex },
    ];
  }
  return filter;
};

export const getLeads = async (organizationId, query) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 20;
  const skip = (page - 1) * limit;
  const sortField = query.sortBy || 'createdAt';
  const sortOrder = query.order === 'asc' ? 1 : -1;

  const filter = buildFilter(organizationId, query);
  const [leads, total] = await Promise.all([
    Lead.find(filter)
      .populate('assignedTo', 'firstName lastName avatar')
      .populate('createdBy', 'firstName lastName')
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(limit)
      .lean(),
    Lead.countDocuments(filter),
  ]);

  return {
    leads,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
};

export const getLeadById = async (organizationId, leadId) => {
  const lead = await Lead.findOne({ _id: leadId, organizationId, isDeleted: false })
    .populate('assignedTo', 'firstName lastName avatar email')
    .populate('createdBy', 'firstName lastName')
    .populate('convertedToCustomer', 'firstName lastName email');
  if (!lead) throw new AppError('Lead not found.', 404);
  return lead;
};

export const createLead = async (organizationId, userId, data) => {
  const existing = await Lead.findOne({ organizationId, email: data.email, isDeleted: false });
  if (existing) throw new AppError('A lead with this email already exists.', 409);

  const lead = await Lead.create({ ...data, organizationId, createdBy: userId });
  return lead.populate('assignedTo', 'firstName lastName avatar');
};

export const updateLead = async (organizationId, leadId, data) => {
  const lead = await Lead.findOneAndUpdate(
    { _id: leadId, organizationId, isDeleted: false },
    { $set: data },
    { new: true, runValidators: true }
  ).populate('assignedTo', 'firstName lastName avatar');
  if (!lead) throw new AppError('Lead not found.', 404);
  return lead;
};

export const deleteLead = async (organizationId, leadId) => {
  const lead = await Lead.findOneAndUpdate(
    { _id: leadId, organizationId, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true }
  );
  if (!lead) throw new AppError('Lead not found.', 404);
  return lead;
};

export const getLeadStats = async (organizationId) => {
  const stats = await Lead.aggregate([
    { $match: { organizationId, isDeleted: false } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalValue: { $sum: '$estimatedValue' },
        avgScore: { $avg: '$aiScore' },
      },
    },
  ]);

  const sourceStats = await Lead.aggregate([
    { $match: { organizationId, isDeleted: false } },
    { $group: { _id: '$source', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  return { statusStats: stats, sourceStats };
};
