import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, unique: true, lowercase: true },
    email: { type: String, required: true, lowercase: true },
    phone: { type: String },
    website: { type: String },
    logo: { type: String },
    industry: { type: String },
    size: {
      type: String,
      enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'],
    },
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      zip: String,
    },
    subscription: {
      plan: { type: String, enum: ['free', 'trial', 'starter', 'professional', 'enterprise'], default: 'free' },
      status: { type: String, enum: ['active', 'inactive', 'trial', 'cancelled'], default: 'trial' },
      trialEndsAt: { type: Date },
      currentPeriodEnd: { type: Date },
    },
    settings: {
      timezone: { type: String, default: 'UTC' },
      currency: { type: String, default: 'USD' },
      dateFormat: { type: String, default: 'MM/DD/YYYY' },
      language: { type: String, default: 'en' },
    },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

organizationSchema.index({ email: 1 });
organizationSchema.index({ 'subscription.plan': 1 });

organizationSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  }
  next();
});

export default mongoose.model('Organization', organizationSchema);
