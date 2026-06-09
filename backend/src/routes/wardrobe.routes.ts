import { Router } from 'express';
import { wardrobeController } from '../controllers/wardrobe.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

router.use(protect);

router.get('/', wardrobeController.getWardrobeItems);
router.post('/', wardrobeController.createWardrobeItem);
router.patch('/:id', wardrobeController.updateWardrobeItem);
router.delete('/:id', wardrobeController.deleteWardrobeItem);

export default router;
