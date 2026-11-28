import mongoose from 'mongoose';

const EXPENSE_CATEGORIES = [
  'salaries', 'marketing', 'software', 'office_rent', 'operations', 'travel', 'other',
];

const expenseSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    createdBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    category:    { type: String, enum: EXPENSE_CATEGORIES, required: true },
    description: { type: String, trim: true },
    amount:      { type: Number, required: true, min: 0 },
    currency:    { type: String, default: 'INR' },
    date:        { type: Date, required: true, index: true },

    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

expenseSchema.index({ organizationId: 1, date: -1 });

export { EXPENSE_CATEGORIES };
export default mongoose.model('Expense', expenseSchema);
