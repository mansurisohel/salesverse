import AuditLog from '../models/AuditLog.js';

export const getAuditLogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, entity, action, userId } = req.query;
    const filter = { organizationId: req.organizationId };
    if (entity) filter.entity = entity;
    if (action) filter.action = new RegExp(action, 'i');
    if (userId) filter.userId = userId;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .populate('userId', 'firstName lastName email avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      AuditLog.countDocuments(filter),
    ]);

    res.status(200).json({ status: 'success', data: { logs, total, page: parseInt(page) } });
  } catch (err) { next(err); }
};

// Helper to log actions (used by other controllers)
export const logAction = async ({ organizationId, userId, action, entity, entityId, description, ipAddress, before, after }) => {
  try {
    await AuditLog.create({ organizationId, userId, action, entity, entityId, description, ipAddress, before, after });
  } catch (err) {
    console.warn('[Audit] Failed to log:', err.message);
  }
};
