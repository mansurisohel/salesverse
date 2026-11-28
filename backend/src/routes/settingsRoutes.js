import { Router } from 'express';
import { getSettings, updateProfile, updatePassword, updateOrganization, updatePreferences } from '../controllers/settingsController.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();
router.use(authenticate);

router.get('/',                 getSettings);
router.put('/profile',          updateProfile);
router.put('/password',         updatePassword);
router.put('/organization',     updateOrganization);
router.put('/preferences',      updatePreferences);

export default router;
