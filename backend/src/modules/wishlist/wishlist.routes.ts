import { Router } from 'express';
import { wishlistController } from './wishlist.controller';
import { protect } from '../../middleware/auth.middleware';

const wishlistRouter = Router();

// All wishlist routes require authentication
wishlistRouter.use(protect as any);

// GET /wishlist — Fetch user's wishlist
wishlistRouter.get('/', wishlistController.getWishlist);

// POST /wishlist/toggle — Add or remove from wishlist
wishlistRouter.post('/toggle', wishlistController.toggleItem);

// DELETE /wishlist/:productId — Remove specific item
wishlistRouter.delete('/:productId', wishlistController.removeItem);

// DELETE /wishlist — Clear entire wishlist
wishlistRouter.delete('/', wishlistController.clearWishlist);

export default wishlistRouter;
