import { Router } from 'express';
import authMiddleware from '../../middleware/auth.middleware';
import { getOrders, createOrders } from './order.controller';

const router = Router();

router.use(authMiddleware.protect);

router.get('/', getOrders);
router.post('/', createOrders);

export { router as orderRouter };
