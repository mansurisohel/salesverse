import { Router } from 'express';
import { getActivities, createActivity, updateActivity, deleteActivity } from '../controllers/activityController.js';
import { authenticate } from '../middlewares/auth.js';
const router = Router();
router.use(authenticate);
router.route('/').get(getActivities).post(createActivity);
router.route('/:id').put(updateActivity).delete(deleteActivity);
export default router;
