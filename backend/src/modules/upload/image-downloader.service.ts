import { ApiError } from '../../utils/ApiError';

export class ProductImageDownloaderService {
  /**
   * Validates an image URL by checking if it's reachable.
   * Uses a GET request with an AbortController instead of HEAD,
   * since many CDNs / Gradio endpoints don't support HEAD requests properly.
   * @param url The image URL to validate
   */
  async validateImage(url: string): Promise<boolean> {
    if (!url || typeof url !== 'string' || !url.startsWith('http')) {
      return false;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Just check if the server responded with success — don't require image/* content type
      // because some CDNs return application/octet-stream for images
      return response.ok;
    } catch (error) {
      console.error(`[ProductImageDownloaderService] Failed to validate image ${url}:`, error);
      return false;
    }
  }

  /**
   * Downloads an image from a URL and returns it as a Buffer.
   * @param url The image URL to download
   * @returns Buffer containing the image data
   */
  async downloadImage(url: string): Promise<Buffer> {
    try {
      console.log(`[ProductImageDownloaderService] Downloading image from ${url}`);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout

      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      console.log(`[ProductImageDownloaderService] Successfully downloaded image (${buffer.length} bytes)`);
      return buffer;
    } catch (error) {
      console.error(`[ProductImageDownloaderService] Error downloading image from ${url}:`, error);
      throw new ApiError(500, 'Failed to download product image temporarily.');
    }
  }

  /**
   * Cleans up temporary image resources.
   * Since we use in-memory buffers instead of temp files to prevent permanent storage,
   * this is mostly a conceptual cleanup to let the garbage collector know we're done.
   * @param buffer Reference to the buffer to clear
   */
  cleanup(buffer: Buffer | null): void {
    if (buffer) {
      // In Node.js, buffers are garbage collected automatically.
      // We explicitly clear the reference from the caller side by assigning null.
      buffer = null;
    }
  }
}

export const productImageDownloaderService = new ProductImageDownloaderService();
export default productImageDownloaderService;
