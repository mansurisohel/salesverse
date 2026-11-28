import { Router } from 'express';
import { submitContactMessage } from '../controllers/contactController.js';

const router = Router();

// Public route — no authentication required
router.post('/', submitContactMessage);

export default router;
