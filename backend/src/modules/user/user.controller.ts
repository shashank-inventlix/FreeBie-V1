import { Response } from 'express';
import { userService } from './user.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { ApiError } from '../../utils/ApiError';
import { asyncHandler } from '../../utils/asyncHandler';
import { IAuthenticatedRequest } from '../auth/auth.types';
import { MESSAGES } from '../../constants/messages';

export class UserController {
  getCurrentUser = asyncHandler(async (req: IAuthenticatedRequest, res: Response) => {
    const userId = req.userId!;
    const profile = await userService.getCurrentUser(userId);

    res.status(200).json(new ApiResponse(200, profile, MESSAGES.USER.PROFILE_FETCHED));
  });

  updateProfile = asyncHandler(async (req: IAuthenticatedRequest, res: Response) => {
    const userId = req.userId!;
    const { name, avatar } = req.body;

    const profile = await userService.updateProfile(userId, name, avatar);

    res.status(200).json(new ApiResponse(200, profile, MESSAGES.USER.PROFILE_UPDATED));
  });

  uploadProfileImage = asyncHandler(async (req: IAuthenticatedRequest, res: Response) => {
    const userId = req.userId!;
    const file = req.file;

    if (!file) {
      throw new ApiError(400, 'Please provide an image file.');
    }

    const imageUrl = await userService.uploadProfileImage(userId, file.buffer);

    res.status(200).json(new ApiResponse(200, { profileImageUrl: imageUrl }, 'Profile image uploaded successfully.'));
  });

  changePassword = asyncHandler(async (req: IAuthenticatedRequest, res: Response) => {
    const userId = req.userId!;
    const { currentPassword, newPassword } = req.body;

    const message = await userService.changePassword(userId, currentPassword, newPassword);

    res.status(200).json(new ApiResponse(200, null, message));
  });

  deleteAccount = asyncHandler(async (req: IAuthenticatedRequest, res: Response) => {
    const userId = req.userId!;
    const message = await userService.deleteAccount(userId);

    res.status(200).json(new ApiResponse(200, null, message));
  });
}

export const userController = new UserController();
export default userController;
