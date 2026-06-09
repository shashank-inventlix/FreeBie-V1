import client from '../axios/client';
import { ENDPOINTS } from '../endpoints';
import { ApiResponse } from '../../types/api.types';
import { logger } from '../../utils/logger';
import { useAuthStore } from '../../store/useAuthStore';
import { API_BASE_URL } from '../../config/api';

export interface ITryOnResponse {
  resultUrl: string;
  historyId: string;
}

export const aiService = {
  /**
   * Generates a virtual try-on by sending the user image and product details to the backend.
   * Uses multipart/form-data.
   * @param imageUri The local URI of the user's picked image (optional if already uploaded)
   * @param productId The database ID of the product
   * @param garmentUrl The image URL of the garment (the product image)
   */
  generateVirtualTryOn: async (
    imageUri: string | null,
    productId: string,
    garmentUrl: string
  ): Promise<ApiResponse<ITryOnResponse>> => {
    try {
      logger.info(`[AIService] Starting try-on generation for product ${productId}...`);
      
      const formData = new FormData();
      formData.append('productId', productId);
      formData.append('garmentUrl', garmentUrl);
      
      if (imageUri) {
        // Determine file extension and MIME type from URI
        const filename = imageUri.split('/').pop() || 'try-on-image.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image/jpeg`;
        
        // Format file data for React Native FormData
        // @ts-ignore
        formData.append('image', {
          uri: imageUri,
          name: filename,
          type: type,
        });
      }

      // Use native fetch to avoid Axios FormData boundary issues in React Native
      const token = useAuthStore.getState().accessToken;
      const fetchResponse = await fetch(`${API_BASE_URL}${ENDPOINTS.AI.TRY_ON}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
          // Do NOT set Content-Type, fetch will automatically set it with the correct boundary
        },
        body: formData,
      });

      if (!fetchResponse.ok) {
        let errorMsg = 'Failed to generate try-on.';
        try {
          const errData = await fetchResponse.json();
          errorMsg = errData.message || errorMsg;
        } catch (e) {}
        throw new Error(errorMsg);
      }

      const responseData: ApiResponse<ITryOnResponse> = await fetchResponse.json();

      logger.info(`[AIService] Try-on generated successfully! URL: ${responseData.data.resultUrl}`);
      return responseData;
    } catch (error: any) {
      logger.error('[AIService] Error during Virtual Try-On generation:', error);
      throw error;
    }
  },

  /**
   * Fetches the try-on history for the authenticated user.
   */
  getTryOnHistory: async (): Promise<ApiResponse<{ history: any[] }>> => {
    try {
      const response = await client.get(ENDPOINTS.AI.HISTORY);
      return response.data;
    } catch (error) {
      logger.error('[AIService] Error fetching Try-On history:', error);
      throw error;
    }
  }
};

export default aiService;
