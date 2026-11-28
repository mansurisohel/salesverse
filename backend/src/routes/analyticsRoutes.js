import { Router } from 'express';
import { getDashboard, getRevenue, getLeadSources, getPipelineFunnel, getFinancials } from '../controllers/analyticsController.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();
router.use(authenticate);

router.get('/dashboard',      getDashboard);
router.get('/revenue',        getRevenue);
router.get('/lead-sources',   getLeadSources);
router.get('/pipeline-funnel',getPipelineFunnel);
router.get('/financials',     getFinancials);

export default router;
