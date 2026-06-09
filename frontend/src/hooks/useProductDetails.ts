import { useQuery } from '@tanstack/react-query';
import productService from '../api/services/product.service';
import { logger } from '../utils/logger';

export const useProductDetails = (slug: string) => {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: async () => {
      logger.info(`[useProductDetails] Fetching product details for slug: ${slug}`);
      const response = await productService.getProductBySlug(slug);
      return response.data;
    },
    enabled: !!slug,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
};

export default useProductDetails;
