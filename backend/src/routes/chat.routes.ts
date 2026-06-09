import { Router } from 'express';
import { ChatController } from '../controllers/chat.controller';
import multer from 'multer';

const upload = multer({ storage: multer.memoryStorage() });

// import { protect } from '../middlewares/auth.middleware'; // Uncomment when fully integrating auth

const router = Router();

// Apply auth middleware to all chat routes
// router.use(protect);

router.post('/session/start', ChatController.startNewConversation);
router.post('/conversation/new', ChatController.startNewConversation); // Alias
router.post('/message', ChatController.sendMessage);
router.post('/message/image-analysis', upload.single('image'), ChatController.sendImageMessage);
router.post('/message/stream', ChatController.streamMessage);
router.post('/message/measurement-callback-stream', ChatController.measurementCallbackStream);
router.get('/session/:id/history', ChatController.getConversation);
router.put('/message/:message_id/feedback', ChatController.updateFeedback);
router.get('/conversations', ChatController.getConversations);
router.get('/conversation/:id', ChatController.getConversation);
router.delete('/conversation/:id', ChatController.deleteConversation);

router.post('/product/click', ChatController.trackProductInteraction);
router.post('/product/save', ChatController.trackProductInteraction);

// Avatar profile persistence
router.post('/profile/avatar', ChatController.saveAvatarProfile);
router.get('/profile/avatar', ChatController.getAvatarProfile);

export default router;
