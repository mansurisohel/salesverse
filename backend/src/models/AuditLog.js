import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  userId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action:         { type: String, required: true },
  entity:         { type: String, required: true },
  entityId:       { type: mongoose.Schema.Types.ObjectId },
  description:    { type: String, required: true },
  ipAddress:      { type: String },
  userAgent:      { type: String },
  before:         { type: mongoose.Schema.Types.Mixed },
  after:          { type: mongoose.Schema.Types.Mixed },
  status:         { type: String, enum: ['success','failure'], default: 'success' },
}, { timestamps: true });

auditLogSchema.index({ organizationId: 1, createdAt: -1 });
auditLogSchema.index({ organizationId: 1, userId: 1 });
auditLogSchema.index({ organizationId: 1, entity: 1 });

export default mongoose.model('AuditLog', auditLogSchema);
