import { useInfiniteQuery } from '@tanstack/react-query';
import productService from '../api/services/product.service';
import { logger } from '../utils/logger';

interface UseProductsOptions {
  category?: string;
  sortBy?: string;
  order?: 'asc' | 'desc';
  minPrice?: number;
  maxPrice?: number;
  limit?: number;
}

export const useProducts = (options: UseProductsOptions = {}) => {
  const { category = 'All', sortBy, order, minPrice, maxPrice, limit = 10 } = options;

  const query = useInfiniteQuery({
    queryKey: ['products', { category, sortBy, order, minPrice, maxPrice, limit }],
    queryFn: async ({ pageParam = 1, signal }) => {
      logger.info(`[useProducts] Fetching page ${pageParam} | filter: ${category} | sort: ${sortBy} ${order} | price: ${minPrice}-${maxPrice}`);
      
      // Pass category directly — backend handles case-insensitive matching
      const apiCategory = category === 'All' ? undefined : category;

      const response = await productService.getProducts(
        {
          color: apiCategory,
          sortBy,
          order,
          minPrice,
          maxPrice,
          page: pageParam,
          limit,
        },
        signal
      );
      return response.data;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.pagination.hasNextPage) {
        return lastPage.pagination.currentPage + 1;
      }
      return undefined;
    },
  });

  return {
    ...query,
    products: query.data?.pages.flatMap((page) => page.products) ?? [],
    // Force skeletons immediately when transitioning category filter (isFetching is true and not loading more pages)
    showSkeletons: query.isPending || (query.isFetching && !query.isFetchingNextPage),
  };
};

export default useProducts;
