import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, index: true },
    phone: { type: String },
    company: { type: String },
    title: { type: String },
    website: { type: String },

    status: {
      type: String,
      enum: ['new', 'contacted', 'qualified', 'unqualified', 'converted', 'lost'],
      default: 'new',
      index: true,
    },
    source: {
      type: String,
      enum: ['website', 'referral', 'social_media', 'email_campaign', 'cold_call', 'trade_show', 'other'],
      default: 'other',
    },
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },

    aiScore: { type: Number, min: 0, max: 100, default: null },
    aiScoreDetails: {
      companyFit: Number,
      engagement: Number,
      sourceQuality: Number,
      dealPotential: Number,
      explanation: String,
      lastCalculated: Date,
    },

    industry: { type: String },
    companySize: { type: String, enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'] },
    estimatedValue: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' },

    address: {
      city: String,
      state: String,
      country: String,
    },

    tags: [{ type: String }],
    notes: { type: String },
    customFields: { type: mongoose.Schema.Types.Mixed },

    lastContactedAt: { type: Date },
    convertedAt: { type: Date },
    convertedToCustomer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },

    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

leadSchema.index({ organizationId: 1, status: 1 });
leadSchema.index({ organizationId: 1, createdAt: -1 });
leadSchema.index({ organizationId: 1, email: 1 }, { unique: true });
leadSchema.index({ firstName: 'text', lastName: 'text', company: 'text', email: 'text' });

leadSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

export default mongoose.model('Lead', leadSchema);
