import { Router } from 'express';
import { getPipelineView, getDeals, createDeal, updateDeal, deleteDeal, getDealStats } from '../controllers/dealController.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();
router.use(authenticate);

router.get('/pipeline',   getPipelineView);
router.get('/stats',      getDealStats);
router.route('/').get(getDeals).post(createDeal);
router.route('/:id').put(updateDeal).delete(deleteDeal);

export default router;
