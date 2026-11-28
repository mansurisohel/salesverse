import User from '../models/User.js';
import Organization from '../models/Organization.js';
import { AppError } from '../utils/AppError.js';

export const updateProfile = async (req, res, next) => {
  try {
    const { firstName, lastName, phone, title } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { firstName, lastName, phone, title } },
      { new: true, runValidators: true }
    ).select('-password -refreshToken');
    res.status(200).json({ status: 'success', data: { user } });
  } catch (err) { next(err); }
};

export const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword)
      return next(new AppError('Both current and new passwords are required.', 400));
    if (newPassword.length < 8)
      return next(new AppError('New password must be at least 8 characters.', 400));
    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return next(new AppError('Current password is incorrect.', 401));
    user.password = newPassword;
    await user.save();
    res.status(200).json({ status: 'success', message: 'Password updated successfully.' });
  } catch (err) { next(err); }
};

export const updateOrganization = async (req, res, next) => {
  try {
    const { name, industry, size, timezone, currency } = req.body;
    const update = {};
    if (name)     update.name = name;
    if (industry) update.industry = industry;
    if (size)     update.size = size;
    if (timezone) update['settings.timezone'] = timezone;
    if (currency) update['settings.currency'] = currency;
    const org = await Organization.findByIdAndUpdate(
      req.user.organizationId,
      { $set: update },
      { new: true, runValidators: true }
    );
    if (!org) return next(new AppError('Organization not found.', 404));
    res.status(200).json({ status: 'success', data: { organization: org } });
  } catch (err) { next(err); }
};

export const updatePreferences = async (req, res, next) => {
  try {
    // Build a dot-notation update to avoid wiping unrelated preference fields
    const updates = {};
    const flatten = (obj, prefix = 'preferences') => {
      for (const [k, v] of Object.entries(obj)) {
        const path = `${prefix}.${k}`;
        if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
          flatten(v, path);
        } else {
          updates[path] = v;
        }
      }
    };
    flatten(req.body);
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true }
    ).select('-password -refreshToken');
    res.status(200).json({ status: 'success', data: { user } });
  } catch (err) { next(err); }
};

export const getSettings = async (req, res, next) => {
  try {
    const [user, organization] = await Promise.all([
      User.findById(req.user._id).select('-password -refreshToken'),
      Organization.findById(req.user.organizationId),
    ]);
    res.status(200).json({ status: 'success', data: { user, organization } });
  } catch (err) { next(err); }
};
