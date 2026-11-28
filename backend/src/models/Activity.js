import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  type: { type: String, enum: ['call', 'email', 'meeting', 'note', 'task'], required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  status: { type: String, enum: ['planned', 'completed', 'cancelled'], default: 'planned' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  dueDate: { type: Date },
  completedAt: { type: Date },
  duration: { type: Number },
  leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  dealId: { type: mongoose.Schema.Types.ObjectId, ref: 'Deal' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date },
}, { timestamps: true });

activitySchema.index({ organizationId: 1, type: 1 });
activitySchema.index({ organizationId: 1, createdAt: -1 });
activitySchema.index({ organizationId: 1, leadId: 1 });
activitySchema.index({ organizationId: 1, customerId: 1 });

export default mongoose.model('Activity', activitySchema);
