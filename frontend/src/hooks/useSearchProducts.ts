import { useQuery } from '@tanstack/react-query';
import productService from '../api/services/product.service';
import { logger } from '../utils/logger';

export const useSearchProducts = (query: string) => {
  const searchQuery = query.trim();

  const queryResult = useQuery({
    queryKey: ['products', 'search', searchQuery],
    queryFn: async ({ signal }) => {
      logger.info(`[useSearchProducts] Requesting search results for "${searchQuery}"...`);
      const response = await productService.searchProducts(searchQuery, 1, 20, signal);
      return response.data;
    },
    enabled: searchQuery.length > 0,
    staleTime: 1000 * 30, // 30 seconds
  });

  return {
    ...queryResult,
    products: queryResult.data?.products ?? [],
  };
};

export default useSearchProducts;
