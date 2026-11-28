import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    convertedFromLead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },

    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, index: true },
    phone: { type: String },
    company: { type: String },
    title: { type: String },
    website: { type: String },
    avatar: { type: String },

    status: {
      type: String,
      enum: ['active', 'inactive', 'churned', 'vip'],
      default: 'active',
      index: true,
    },

    // Customer lifecycle stage — drives the Customers page filter tabs,
    // StatusBadge color coding, and AI Suite churn-risk queries.
    lifecycleStage: {
      type: String,
      enum: ['onboarding', 'active', 'at_risk', 'churned'],
      default: 'onboarding',
      index: true,
    },

    industry: { type: String },
    companySize: { type: String },
    annualRevenue: { type: Number },
    currency: { type: String, default: 'USD' },
    totalSpend: { type: Number, default: 0 },

    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      zip: String,
    },

    tags: [{ type: String }],
    notes: { type: String },
    customFields: { type: mongoose.Schema.Types.Mixed },

    lastInteractionAt: { type: Date },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

customerSchema.index({ organizationId: 1, status: 1 });
customerSchema.index({ organizationId: 1, lifecycleStage: 1 });
customerSchema.index({ organizationId: 1, createdAt: -1 });
customerSchema.index({ firstName: 'text', lastName: 'text', company: 'text', email: 'text' });

customerSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

export default mongoose.model('Customer', customerSchema);
