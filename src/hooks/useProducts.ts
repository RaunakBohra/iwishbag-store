import { useQuery } from '@tanstack/react-query';
import { CACHE_CONFIG } from '@/lib/constants';
import { apiClient, shouldRetry, getRetryDelay } from '@/lib/api-client';
import type { Product } from '@/services/aws-database';

interface ProductFilters {
  category?: string;
  search?: string;
  page?: number;
  limit?: number;
}

interface ProductsResponse {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
  success: boolean;
}

export const useProducts = (filters: ProductFilters = {}) => {
  const queryKey = ['products', filters];
  
  return useQuery({
    queryKey,
    queryFn: async (): Promise<ProductsResponse> => {
      const params: Record<string, string> = {};
      
      if (filters.category && filters.category !== 'all') {
        params.category = filters.category;
      }
      if (filters.search) {
        params.search = filters.search;
      }
      if (filters.page) {
        params.page = filters.page.toString();
      }
      if (filters.limit) {
        params.limit = filters.limit.toString();
      }
      
      return apiClient.get<ProductsResponse>('/api/products', Object.keys(params).length > 0 ? params : undefined);
    },
    staleTime: CACHE_CONFIG.PRODUCT_LIST_TTL * 1000,
    gcTime: CACHE_CONFIG.PRODUCT_LIST_TTL * 2 * 1000,
    retry: (failureCount, error) => shouldRetry(error, failureCount),
    retryDelay: getRetryDelay,
  });
};

export const useProduct = (productId: string) => {
  return useQuery({
    queryKey: ['product', productId],
    queryFn: async (): Promise<Product> => {
      const data = await apiClient.get<{ product: Product }>(`/api/products/${productId}`);
      return data.product;
    },
    staleTime: CACHE_CONFIG.PRODUCT_LIST_TTL * 1000,
    gcTime: CACHE_CONFIG.PRODUCT_LIST_TTL * 2 * 1000,
    retry: (failureCount, error) => shouldRetry(error, failureCount),
    retryDelay: getRetryDelay,
    enabled: !!productId,
  });
};