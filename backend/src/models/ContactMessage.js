import mongoose from 'mongoose';

const contactMessageSchema = new mongoose.Schema(
  {
    name:    { type: String, required: true, trim: true, maxlength: 100 },
    email:   { type: String, required: true, trim: true, lowercase: true, maxlength: 150 },
    company: { type: String, trim: true, maxlength: 150 },
    subject: {
      type: String,
      enum: ['sales', 'support', 'partnership', 'careers', 'other'],
      default: 'other',
    },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    status:  { type: String, enum: ['new', 'read', 'resolved'], default: 'new' },
  },
  { timestamps: true }
);

export default mongoose.model('ContactMessage', contactMessageSchema);
