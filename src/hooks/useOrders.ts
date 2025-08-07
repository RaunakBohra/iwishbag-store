import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CACHE_CONFIG } from '@/lib/constants';
import type { Order, OrderFilters } from '@/lib/orders';

interface OrdersResponse {
  orders: Order[];
  total?: number;
  success?: boolean;
}

export const useOrders = (filters: OrderFilters = {}) => {
  const queryKey = ['orders', filters];
  
  return useQuery({
    queryKey,
    queryFn: async (): Promise<Order[]> => {
      const params = new URLSearchParams();
      
      if (filters.status) {
        params.append('status', filters.status);
      }
      if (filters.customerEmail) {
        params.append('customerEmail', filters.customerEmail);
      }
      if (filters.orderNumber) {
        params.append('orderNumber', filters.orderNumber);
      }
      if (filters.startDate) {
        params.append('startDate', filters.startDate);
      }
      if (filters.endDate) {
        params.append('endDate', filters.endDate);
      }
      
      const response = await fetch(`/api/orders?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }
      
      return response.json();
    },
    staleTime: CACHE_CONFIG.DEFAULT_TTL * 1000, // 5 minutes
    gcTime: CACHE_CONFIG.DEFAULT_TTL * 2 * 1000,
    retry: 3,
  });
};

export const useOrder = (orderId: string) => {
  return useQuery({
    queryKey: ['order', orderId],
    queryFn: async (): Promise<Order> => {
      const response = await fetch(`/api/orders/${orderId}`);
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Order not found');
        }
        throw new Error('Failed to fetch order');
      }
      
      return response.json();
    },
    staleTime: CACHE_CONFIG.DEFAULT_TTL * 1000,
    gcTime: CACHE_CONFIG.DEFAULT_TTL * 2 * 1000,
    retry: 3,
    enabled: !!orderId,
  });
};

export const useCreateOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>) => {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create order');
      }
      
      return response.json();
    },
    onSuccess: () => {
      // Invalidate orders list to refetch with new data
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
};

export const useUpdateOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ orderId, updates }: { orderId: string; updates: Partial<Order> }) => {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update order');
      }
      
      return response.json();
    },
    onSuccess: (_, { orderId }) => {
      // Invalidate both the specific order and orders list
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
};