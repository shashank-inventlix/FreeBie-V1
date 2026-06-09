/// <reference types="multer" />
import { ApiError } from '../../utils/ApiError';
// @ts-ignore
import { Client } from '@gradio/client';

export class AiService {
  async generateTryOn(userImage: Express.Multer.File, garmentUrl: string): Promise<string> {
    try {
      console.log(`[AI Service] Starting Free Gradio Try-On generation...`);

      // 1. Fetch the garment image and convert to Blob
      console.log(`[AI Service] Fetching garment image...`);
      const garmentRes = await fetch(garmentUrl);
      if (!garmentRes.ok) throw new Error("Failed to fetch garment image");
      const garmentBlob = await garmentRes.blob();

      // 2. Convert user uploaded Multer file to Blob
      const humanBlob = new Blob([new Uint8Array(userImage.buffer)], { type: userImage.mimetype });

      // 3. Call public Gradio Space (yisol/IDM-VTON)
      console.log(`[AI Service] Connecting to IDM-VTON Gradio Space...`);
      const client = await Client.connect("yisol/IDM-VTON");
      
      console.log(`[AI Service] Submitting Try-On prediction...`);
      const result: any = await client.predict("/tryon", { 
        dict: { background: humanBlob, layers: [], composite: null },
        garm_img: garmentBlob,
        garment_des: "clothing",
        is_checked: true,
        is_checked_crop: false,
        denoise_steps: 30,
        seed: 42
      });

      console.log(`[AI Service] Try-On generation complete!`);

      // Result format from IDM-VTON is typically an array where the first element is the output image
      // Depending on the version, it might be an object with a 'url' property
      const outputImage = result.data?.[0]?.url || result.data?.[0];
      
      if (!outputImage) {
        throw new Error("Failed to extract image URL from Gradio response");
      }

      return outputImage;

    } catch (error) {
      console.error('[AI Service] Error generating Try-On:', error);
      throw new ApiError(500, 'Failed to generate AI Try-On. Please try again later.');
    }
  }
}

export const aiService = new AiService();
export default aiService;
