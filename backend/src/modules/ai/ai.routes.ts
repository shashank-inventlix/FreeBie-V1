import { Router } from 'express';
import { aiController } from './ai.controller';
import { protect } from '../../middleware/auth.middleware';
import multer from 'multer';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max size
  },
});

import { historyController } from './history.controller';

export const aiRouter = Router();

// Protect the route and handle single image upload with the key "image"
aiRouter.post('/try-on', protect, upload.single('image'), aiController.tryOn);

// Try-on history
aiRouter.get('/history', protect, historyController.getHistory);

export default aiRouter;
