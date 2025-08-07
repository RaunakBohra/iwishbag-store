import { useQuery } from '@tanstack/react-query';
import { CACHE_CONFIG } from '@/lib/constants';
import type { Category } from '@/services/aws-database';

interface CategoriesResponse {
  categories: Category[];
  success: boolean;
}

export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async (): Promise<CategoriesResponse> => {
      const response = await fetch('/api/categories');
      if (!response.ok) {
        throw new Error('Failed to fetch categories');
      }
      return response.json();
    },
    staleTime: CACHE_CONFIG.CATEGORY_LIST_TTL * 1000, // Convert to milliseconds
    gcTime: CACHE_CONFIG.CATEGORY_LIST_TTL * 2 * 1000, // Keep in cache for double the stale time
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};