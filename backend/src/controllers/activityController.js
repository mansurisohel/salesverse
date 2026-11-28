import Activity from '../models/Activity.js';
import { AppError } from '../utils/AppError.js';

export const getActivities = async (req, res, next) => {
  try {
    const { limit = 50, type, status, page = 1 } = req.query;
    const filter = { organizationId: req.organizationId, isDeleted: false };
    if (type) filter.type = type;
    if (status) filter.status = status;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [activities, total] = await Promise.all([
      Activity.find(filter)
        .populate('createdBy', 'firstName lastName avatar')
        .populate('assignedTo', 'firstName lastName')
        .populate('leadId', 'firstName lastName company')
        .populate('customerId', 'firstName lastName company')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Activity.countDocuments(filter),
    ]);
    res.status(200).json({ status: 'success', data: { activities, total, page: parseInt(page) } });
  } catch (err) { next(err); }
};

export const createActivity = async (req, res, next) => {
  try {
    const activity = await Activity.create({
      ...req.body,
      organizationId: req.organizationId,
      createdBy: req.user._id,
    });
    const populated = await activity.populate('createdBy', 'firstName lastName');
    res.status(201).json({ status: 'success', data: { activity: populated } });
  } catch (err) { next(err); }
};

export const updateActivity = async (req, res, next) => {
  try {
    const update = { ...req.body };
    if (req.body.status === 'completed' && !req.body.completedAt) update.completedAt = new Date();
    const activity = await Activity.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.organizationId, isDeleted: false },
      { $set: update },
      { new: true, runValidators: true }
    ).populate('createdBy', 'firstName lastName');
    if (!activity) return next(new AppError('Activity not found.', 404));
    res.status(200).json({ status: 'success', data: { activity } });
  } catch (err) { next(err); }
};

export const deleteActivity = async (req, res, next) => {
  try {
    const activity = await Activity.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.organizationId },
      { isDeleted: true, deletedAt: new Date() },
      { new: true }
    );
    if (!activity) return next(new AppError('Activity not found.', 404));
    res.status(200).json({ status: 'success', message: 'Activity deleted.' });
  } catch (err) { next(err); }
};
