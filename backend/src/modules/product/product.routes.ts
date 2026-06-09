import { Router } from 'express';
import { productController } from './product.controller';
import { apiLimiter } from '../../middleware/rateLimit.middleware';
import { protect } from '../../middleware/auth.middleware';

export const productRouter = Router();

// GET /products/trending — Fetch top trending products
productRouter.get('/trending', apiLimiter, productController.getTrending);

// GET /products/search?q=keyword — Search products
productRouter.get('/search', apiLimiter, productController.search);

// GET /products/categories — Fetch all categories
productRouter.get('/categories', apiLimiter, productController.getCategories);

// GET /products — Fetch all products (with filters & pagination)
productRouter.get('/', apiLimiter, productController.getAll);

// GET /products/:slug — Fetch single product by slug
productRouter.get('/:slug', apiLimiter, productController.getBySlug);

// POST /products/:slug/reviews — Add a review (Authenticated)
productRouter.post('/:slug/reviews', protect, apiLimiter, productController.addReview);

export default productRouter;
