import ContactMessage from '../models/ContactMessage.js';
import { AppError } from '../utils/AppError.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_SUBJECTS = ['sales', 'support', 'partnership', 'careers', 'other'];

export const submitContactMessage = async (req, res, next) => {
  try {
    const { name, email, company, subject, message } = req.body;

    if (!name?.trim() || name.trim().length < 2) {
      return next(new AppError('Please enter your full name.', 400));
    }
    if (!email?.trim() || !EMAIL_RE.test(email.trim())) {
      return next(new AppError('Please enter a valid email address.', 400));
    }
    if (!message?.trim() || message.trim().length < 10) {
      return next(new AppError('Message must be at least 10 characters.', 400));
    }
    if (message.trim().length > 3000) {
      return next(new AppError('Message is too long (max 3000 characters).', 400));
    }

    const doc = await ContactMessage.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      company: company?.trim() || undefined,
      subject: VALID_SUBJECTS.includes(subject) ? subject : 'other',
      message: message.trim(),
    });

    res.status(201).json({
      status: 'success',
      data: { id: doc._id, submittedAt: doc.createdAt },
      message: "Thanks — we've received your message and will get back to you within 1 business day.",
    });
  } catch (err) { next(err); }
};
