import client from '../axios/client';
import { ENDPOINTS } from '../endpoints';
import { 
  IUpdateProfilePayload, 
  IChangePasswordPayload, 
  IUserProfile 
} from '../../types/user.types';
import { ApiResponse } from '../../types/api.types';

export const userService = {
  async getProfile(accessToken?: string): Promise<ApiResponse<IUserProfile>> {
    const config = accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : {};
    const response = await client.get(ENDPOINTS.USER.ME, config);
    return response.data;
  },

  async updateProfile(payload: IUpdateProfilePayload): Promise<ApiResponse<IUserProfile>> {
    const response = await client.patch(ENDPOINTS.USER.PROFILE, payload);
    return response.data;
  },

  async changePassword(payload: IChangePasswordPayload): Promise<ApiResponse<string>> {
    const response = await client.post(ENDPOINTS.USER.CHANGE_PASSWORD, payload);
    return response.data;
  },

  async deleteAccount(): Promise<ApiResponse<string>> {
    const response = await client.delete(ENDPOINTS.USER.DELETE_ACCOUNT);
    return response.data;
  },

  async uploadProfileImage(imageUri: string): Promise<ApiResponse<{ profileImageUrl: string }>> {
    const formData = new FormData();
    const filename = imageUri.split('/').pop() || 'profile-image.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : `image/jpeg`;

    // @ts-ignore
    formData.append('image', {
      uri: imageUri,
      name: filename,
      type: type,
    });

    const response = await client.post(ENDPOINTS.USER.PROFILE_IMAGE, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

export default userService;
