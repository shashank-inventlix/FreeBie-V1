import { Router } from 'express';
import { CartController } from './cart.controller';
import { protect } from '../../middleware/auth.middleware';

const router = Router();

// All cart routes require authentication
router.use(protect);

router.get('/', CartController.getCart);
router.post('/add', CartController.addToCart);
router.put('/quantity', CartController.updateQuantity);
router.delete('/remove/:productId/:size', CartController.removeFromCart);
router.delete('/clear', CartController.clearCart);

export default router;
