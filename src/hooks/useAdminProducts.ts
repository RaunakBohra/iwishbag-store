import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productService } from '@/services/aws-database';
import type { Product } from '@/services/aws-database';

// Hook for admin to fetch all products with enhanced filtering
export const useAdminProducts = (filters?: {
  category?: string;
  status?: string;
  search?: string;
}) => {
  return useQuery({
    queryKey: ['admin-products', filters],
    queryFn: async () => {
      let products = await productService.getProducts({
        category: filters?.category && filters.category !== 'All' ? filters.category : undefined,
        search: filters?.search,
      });

      // Apply status filter
      if (filters?.status && filters.status !== 'All') {
        products = products.filter(product => {
          switch (filters.status) {
            case 'Active':
              return product.isActive && (product.quantity || 0) > 0;
            case 'Low Stock':
              return product.isActive && (product.quantity || 0) <= 10 && (product.quantity || 0) > 0;
            case 'Out of Stock':
              return (product.quantity || 0) === 0;
            case 'Inactive':
              return !product.isActive;
            default:
              return true;
          }
        });
      }

      return products;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Hook for creating a new product
export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (productData: Omit<Product, 'id'>) => {
      return await productService.createProduct(productData);
    },
    onSuccess: () => {
      // Invalidate all admin product queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    },
  });
};

// Hook for getting product statistics
export const useProductStats = () => {
  return useQuery({
    queryKey: ['product-stats'],
    queryFn: async () => {
      const products = await productService.getProducts();
      
      const totalProducts = products.length;
      const activeProducts = products.filter(p => p.isActive).length;
      const inactiveProducts = totalProducts - activeProducts;
      const outOfStock = products.filter(p => (p.quantity || 0) === 0).length;
      const lowStock = products.filter(p => (p.quantity || 0) <= 10 && (p.quantity || 0) > 0).length;
      const featuredProducts = products.filter(p => p.isFeatured).length;

      // Calculate total value
      const totalValue = products.reduce((sum, product) => {
        return sum + (product.price * (product.quantity || 0));
      }, 0);

      return {
        totalProducts,
        activeProducts,
        inactiveProducts,
        outOfStock,
        lowStock,
        featuredProducts,
        totalValue,
      };
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 20 * 60 * 1000, // 20 minutes
  });
};