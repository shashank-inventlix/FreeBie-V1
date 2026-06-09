import userRepository from './user.repository';
import authRepository from '../auth/auth.repository';
import { ApiError } from '../../utils/ApiError';
import { MESSAGES } from '../../constants/messages';
import { hashPassword, comparePassword } from '../../utils/password';
import { sendEmail, emailTemplates } from '../../utils/email';
import { IUser } from '../auth/auth.types';

export class UserService {
  /**
   * Safe mapping helper to omit sensitive parameters when returning User model outputs
   */
  private getSafeUser(user: IUser) {
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      profileImageUrl: user.profileImageUrl,
      profileImagePublicId: user.profileImagePublicId,
      isVerified: user.isVerified,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  /**
   * Uploads and sets the user's profile image
   */
  async uploadProfileImage(userId: string, buffer: Buffer) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, MESSAGES.AUTH.USER_NOT_FOUND);
    }

    // Lazy load to avoid circular dependencies if any
    const { cloudinaryService } = await import('../upload/cloudinary.service');

    // 1. Delete old image if it exists
    if (user.profileImagePublicId) {
      await cloudinaryService.deleteImage(user.profileImagePublicId);
    }

    // 2. Upload new image
    const { url, publicId } = await cloudinaryService.uploadImage(buffer);

    // 3. Update database
    const updatedUser = await userRepository.update(userId, {
      profileImageUrl: url,
      profileImagePublicId: publicId,
    });

    if (!updatedUser) {
      throw new ApiError(404, MESSAGES.AUTH.USER_NOT_FOUND);
    }

    return url;
  }

  /**
   * Retrieves profile details of the currently authenticated user
   */
  async getCurrentUser(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, MESSAGES.AUTH.USER_NOT_FOUND);
    }
    return this.getSafeUser(user);
  }

  /**
   * Updates profile fields (name, avatar) of a user
   */
  async updateProfile(userId: string, name?: string, avatar?: string) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, MESSAGES.AUTH.USER_NOT_FOUND);
    }

    const updates: Partial<IUser> = {};
    if (name !== undefined) updates.name = name.trim();
    if (avatar !== undefined) updates.avatar = avatar.trim();

    const updatedUser = await userRepository.update(userId, updates);
    if (!updatedUser) {
      throw new ApiError(404, MESSAGES.AUTH.USER_NOT_FOUND);
    }

    return this.getSafeUser(updatedUser);
  }

  /**
   * Updates/Changes account password securely
   */
  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<string> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, MESSAGES.AUTH.USER_NOT_FOUND);
    }

    // Verify current password is valid
    const isCurrentValid = await comparePassword(currentPassword, user.password);
    if (!isCurrentValid) {
      throw new ApiError(400, 'Current password provided is incorrect.');
    }

    // Enforce password reuse limit (last 3 passwords)
    for (const historicHash of user.passwordHistory || []) {
      const matches = await comparePassword(newPassword, historicHash);
      if (matches) {
        throw new ApiError(400, MESSAGES.AUTH.PASSWORD_REUSE_ERROR);
      }
    }

    // Hash the new password and update passwordHistory array
    const hashedNewPassword = await hashPassword(newPassword);
    const updatedHistory = [...(user.passwordHistory || []), hashedNewPassword].slice(-3);

    // Save changes to DB
    await userRepository.updatePassword(userId, hashedNewPassword, updatedHistory);

    // Terminate all sessions across other devices
    await authRepository.revokeAllSessionsForUser(userId);

    // Send confirmation alert email
    await sendEmail({
      to: user.email,
      subject: 'Security Alert: Password Changed',
      html: emailTemplates.passwordChanged(user.name),
    });

    return MESSAGES.AUTH.PASSWORD_CHANGED_SUCCESS;
  }

  /**
   * Soft-deletes a user profile and revokes all active login sessions
   */
  async deleteAccount(userId: string): Promise<string> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, MESSAGES.AUTH.USER_NOT_FOUND);
    }

    // Soft delete user profile in DB
    await userRepository.deleteSoft(userId);

    // Revoke all sessions immediately
    await authRepository.revokeAllSessionsForUser(userId);

    return MESSAGES.USER.ACCOUNT_DELETED;
  }
}

export const userService = new UserService();
export default userService;
