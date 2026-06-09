import { useState, useCallback } from 'react';

interface UsePaginationOptions {
  initialLimit?: number;
}

export function usePagination(options: UsePaginationOptions = {}) {
  const { initialLimit = 10 } = options;
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(initialLimit);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const resetPagination = useCallback(() => {
    setPage(1);
    setHasMore(true);
  }, []);

  const loadNextPage = useCallback((totalPages: number) => {
    if (page < totalPages) {
      setPage((prevPage) => prevPage + 1);
      setHasMore(true);
    } else {
      setHasMore(false);
    }
  }, [page]);

  return {
    page,
    limit,
    hasMore,
    setPage,
    setLimit,
    setHasMore,
    resetPagination,
    loadNextPage,
  };
}

export default usePagination;
