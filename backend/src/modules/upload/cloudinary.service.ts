import { v2 as cloudinary } from 'cloudinary';
import streamifier from 'streamifier';
import { ApiError } from '../../utils/ApiError';

// Lazy configuration flag — configure on first use so that env vars are guaranteed to be loaded
let isConfigured = false;

function ensureConfigured() {
  if (!isConfigured) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
    isConfigured = true;
  }
}

export class CloudinaryService {
  /**
   * Uploads an image buffer to Cloudinary.
   * @param buffer The image buffer to upload
   * @param folder The folder in Cloudinary to upload to
   * @returns Object containing the uploaded image URL and public ID
   */
  async uploadImage(buffer: Buffer, folder: string = 'freebie/users'): Promise<{ url: string; publicId: string }> {
    ensureConfigured();

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder },
        (error, result) => {
          if (error) {
            console.error('[CloudinaryService] Upload error:', error);
            return reject(new ApiError(500, `Failed to upload image to Cloudinary: ${error.message}`));
          }
          if (!result) {
            return reject(new ApiError(500, 'No result returned from Cloudinary.'));
          }
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });
        }
      );
      streamifier.createReadStream(buffer).pipe(uploadStream);
    });
  }

  /**
   * Deletes an image from Cloudinary by its public ID.
   * @param publicId The public ID of the image
   */
  async deleteImage(publicId: string): Promise<void> {
    try {
      if (!publicId) return;
      ensureConfigured();
      await cloudinary.uploader.destroy(publicId);
    } catch (error) {
      console.error(`[CloudinaryService] Failed to delete image ${publicId}:`, error);
      // We don't throw here to prevent failing the main request if just the cleanup fails
    }
  }
}

export const cloudinaryService = new CloudinaryService();
export default cloudinaryService;
