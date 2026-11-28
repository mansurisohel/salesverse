import AuditLog from '../models/AuditLog.js';

export const createAuditLog = async ({
  organizationId,
  userId,
  action,
  entityType,
  entityId,
  previousData,
  updatedData,
  ipAddress,
  userAgent,
  metadata,
}) => {
  try {
    await AuditLog.create({
      organizationId,
      userId,
      action,
      entityType,
      entityId,
      previousData,
      updatedData,
      ipAddress,
      userAgent,
      metadata,
    });
  } catch (err) {
    // Non-blocking — log to console but don't fail the request
    console.error('[AuditLog] Failed to write audit log:', err.message);
  }
};

export const getClientInfo = (req) => ({
  ipAddress: req.ip || req.headers['x-forwarded-for'] || 'unknown',
  userAgent: req.headers['user-agent'] || 'unknown',
});
