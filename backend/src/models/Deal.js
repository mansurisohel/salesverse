import mongoose from 'mongoose';

const dealSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    title: { type: String, required: true, trim: true },
    description: { type: String },
    value: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD' },
    probability: { type: Number, min: 0, max: 100, default: 50 },

    stage: {
      type: String,
      enum: ['prospecting', 'qualification', 'proposal', 'negotiation', 'closed_won', 'closed_lost'],
      default: 'prospecting',
      index: true,
    },
    stageHistory: [
      {
        stage: String,
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],

    expectedCloseDate: { type: Date },
    actualCloseDate: { type: Date },

    lossReason: { type: String },
    competitorInfo: { type: String },
    tags: [{ type: String }],
    customFields: { type: mongoose.Schema.Types.Mixed },

    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

dealSchema.index({ organizationId: 1, stage: 1 });
dealSchema.index({ organizationId: 1, customerId: 1 });
dealSchema.index({ organizationId: 1, createdAt: -1 });
dealSchema.index({ title: 'text' });

export default mongoose.model('Deal', dealSchema);
