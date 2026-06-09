import { v2 as cloudinary } from 'cloudinary';
import streamifier from 'streamifier';

// Configure cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export class CloudinaryService {
  /**
   * Uploads an image buffer directly to Cloudinary without saving it to disk.
   */
  static uploadImageBuffer(buffer: Buffer, folder: string = 'chat_attachments'): Promise<{ url: string; public_id: string }> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: folder,
          resource_type: 'image',
        },
        (error, result) => {
          if (error) return reject(error);
          if (!result) return reject(new Error('Cloudinary upload returned null result'));
          
          resolve({
            url: result.secure_url,
            public_id: result.public_id,
          });
        }
      );

      streamifier.createReadStream(buffer).pipe(uploadStream);
    });
  }
}
