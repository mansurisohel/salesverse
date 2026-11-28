import { Router } from 'express';
import { scoreLead, generateEmail, summarizeMeeting, getSalesForecast, askAssistant } from '../controllers/aiController.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();
router.use(authenticate);

router.post('/score-lead/:id', scoreLead);
router.post('/generate-email', generateEmail);
router.post('/summarize-meeting', summarizeMeeting);
router.get('/sales-forecast', getSalesForecast);
router.post('/assistant', askAssistant);

export default router;
