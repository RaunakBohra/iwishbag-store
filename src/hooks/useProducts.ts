import { useQuery } from '@tanstack/react-query';
import { CACHE_CONFIG } from '@/lib/constants';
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
      const params = new URLSearchParams();
      
      if (filters.category && filters.category !== 'all') {
        params.append('category', filters.category);
      }
      if (filters.search) {
        params.append('search', filters.search);
      }
      if (filters.page) {
        params.append('page', filters.page.toString());
      }
      if (filters.limit) {
        params.append('limit', filters.limit.toString());
      }
      
      const response = await fetch(`/api/products?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch products');
      }
      
      return response.json();
    },
    staleTime: CACHE_CONFIG.PRODUCT_LIST_TTL * 1000, // Convert to milliseconds
    gcTime: CACHE_CONFIG.PRODUCT_LIST_TTL * 2 * 1000, // Keep in cache for double the stale time
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

export const useProduct = (productId: string) => {
  return useQuery({
    queryKey: ['product', productId],
    queryFn: async (): Promise<Product> => {
      const response = await fetch(`/api/products/${productId}`);
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Product not found');
        }
        throw new Error('Failed to fetch product');
      }
      
      const data = await response.json();
      return data.product;
    },
    staleTime: CACHE_CONFIG.PRODUCT_LIST_TTL * 1000,
    gcTime: CACHE_CONFIG.PRODUCT_LIST_TTL * 2 * 1000,
    retry: 3,
    enabled: !!productId,
  });
};