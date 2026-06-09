import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import config from './config/app';
import { ApiError } from './utils/ApiError';
import { errorHandler } from './middleware/error.middleware';
import { authRouter } from './modules/auth/auth.routes';
import { userRouter } from './modules/user/user.routes';
import { productRouter } from './modules/product/product.routes';
import wishlistRouter from './modules/wishlist/wishlist.routes';
import cartRouter from './modules/cart/cart.routes';
import { aiRouter } from './modules/ai/ai.routes';
import { orderRouter } from './modules/order/order.routes';


export const app = express();

// 1. Core Security Middlewares
app.use(helmet()); // Secure HTTP headers
app.use(
  cors({
    origin: config.isDevelopment ? true : config.clientUrl,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// 2. Request Parsers (With size limiters to avoid Denial of Service)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 3. Logger Middleware (Morgan)
// Note: We utilize standard logger, making sure that raw payloads containing credentials are never logged.
if (!config.isTest) {
  app.use(morgan(config.isProduction ? 'combined' : 'dev'));
}

import chatRouter from './routes/chat.routes';
import wardrobeRouter from './routes/wardrobe.routes';
// 4. API Endpoints — All routes scoped under /api/v1/freebie
app.use('/api/v1/freebie/auth', authRouter);
app.use('/api/v1/freebie/users', userRouter);
app.use('/api/v1/freebie/products', productRouter);
app.use('/api/v1/freebie/wishlist', wishlistRouter);
app.use('/api/v1/freebie/cart', cartRouter);
app.use('/api/v1/freebie/ai', aiRouter);
app.use('/api/v1/freebie/orders', orderRouter);

// Chatbot routes as specifically requested
app.use('/api/v1/freebie/chat', chatRouter);

// Wardrobe routes
app.use('/api/v1/freebie/wardrobe', wardrobeRouter);

// 5. Catch-all undefined pathways (404 Handler)
app.use((_req: Request, _res: Response, next: NextFunction) => {
  next(new ApiError(404, 'Requested endpoint could not be found on this server.'));
});

// 6. Global Error Handling Middleware
app.use(errorHandler);

export default app;
