import { Response } from 'express';
import { aiService } from './ai.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { ApiError } from '../../utils/ApiError';
import { IAuthenticatedRequest } from '../auth/auth.types';
import { productImageDownloaderService } from '../upload/image-downloader.service';
import { cloudinaryService } from '../upload/cloudinary.service';
import { VirtualTryOn } from '../../models/VirtualTryOn';
import { User } from '../../models/User';
import { Product } from '../../models/Product';

export class AiController {
  tryOn = asyncHandler(async (req: IAuthenticatedRequest, res: Response) => {
    let file = req.file;

    // 1. Get product information
    const { productId, garmentUrl } = req.body;
    if (!productId || !garmentUrl) {
      throw new ApiError(400, 'Product ID and garment image URL are required.');
    }

    // 2. Resolve User Profile Image if req.file is not provided
    if (!file) {
      const user = await User.findById(req.userId);
      if (!user || !user.profileImageUrl) {
        throw new ApiError(400, 'Please upload an image or set a profile image first.');
      }

      console.log('[AiController] No file uploaded, downloading user profile image...');
      const buffer = await productImageDownloaderService.downloadImage(user.profileImageUrl);

      file = {
        fieldname: 'image',
        originalname: 'profile-image.jpg',
        encoding: '7bit',
        mimetype: 'image/jpeg',
        size: buffer.length,
        buffer: buffer,
        destination: '',
        filename: 'profile-image.jpg',
        path: '',
        stream: null as any
      };
      console.log(`[AiController] Profile image ready (${buffer.length} bytes)`);
    }

    // 3. Call the existing AI service (pass userImage buffer + garmentUrl string)
    //    The AI service internally fetches the garment image and fuses both images.
    console.log('[AiController] Calling AI service for try-on generation...');
    const resultUrl = await aiService.generateTryOn(file, garmentUrl);
    console.log(`[AiController] AI generation complete. Result URL: ${resultUrl}`);

    // 4. Persist the generated image — try Cloudinary, fall back to direct URL
    let finalImageUrl = resultUrl;
    let publicId: string | null = null;

    const isCloudinaryConfigured =
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name' &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_KEY !== 'your_api_key';

    if (isCloudinaryConfigured) {
      try {
        console.log('[AiController] Uploading generated image to Cloudinary...');
        const generatedImageBuffer = await productImageDownloaderService.downloadImage(resultUrl);
        const uploadResult = await cloudinaryService.uploadImage(generatedImageBuffer, 'freebie/try-ons');

        finalImageUrl = uploadResult.url;
        publicId = uploadResult.publicId;

        // Clean up temporary buffers
        productImageDownloaderService.cleanup(generatedImageBuffer);
        console.log(`[AiController] Cloudinary upload successful: ${finalImageUrl}`);
      } catch (cloudErr) {
        console.warn('[AiController] Cloudinary upload failed, falling back to direct URL:', cloudErr);
        // Keep finalImageUrl = resultUrl (the Gradio temporary URL)
      }
    } else {
      console.log('[AiController] Cloudinary not configured, using direct result URL.');
    }

    // Clean up profile image buffer if we downloaded it
    if (!req.file) {
      productImageDownloaderService.cleanup(file.buffer);
    }

    // 5. Save to VirtualTryOn history
    // Look up the actual MongoDB ObjectId for the product using its string productId (e.g. "OVR_011")
    let mongoProductId = productId;
    const productDoc = await Product.findOne({ productId: productId });
    if (productDoc) {
      mongoProductId = productDoc._id;
    }

    const historyRecord = await VirtualTryOn.create({
      userId: req.userId,
      productId: mongoProductId,
      generatedImageUrl: finalImageUrl,
      generatedImagePublicId: publicId || '',
    });

    console.log(`[AiController] History record saved: ${historyRecord._id}`);

    // 6. Return result
    res.status(200).json(
      new ApiResponse(
        200,
        { resultUrl: finalImageUrl, historyId: historyRecord._id },
        'AI Try-On generated successfully.'
      )
    );
  });
}

export const aiController = new AiController();
export default aiController;
