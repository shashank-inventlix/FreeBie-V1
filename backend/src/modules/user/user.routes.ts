import { Router } from 'express';
import { userController } from './user.controller';
import { protect } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validation.middleware';
import { updateProfileSchema, changePasswordSchema } from './user.validation';

export const userRouter = Router();
import multer from 'multer';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});

// Apply auth guard to all user pathways
userRouter.use(protect);

// Retrieve profile of current logged-in user
userRouter.get('/me', userController.getCurrentUser);

// Update user details (name, avatar)
userRouter.patch('/profile', validate(updateProfileSchema), userController.updateProfile);

// Upload profile image
userRouter.post('/profile-image', upload.single('image'), userController.uploadProfileImage);

// Change user password
userRouter.post('/change-password', validate(changePasswordSchema), userController.changePassword);

// Soft delete account
userRouter.delete('/account', userController.deleteAccount);

export default userRouter;
