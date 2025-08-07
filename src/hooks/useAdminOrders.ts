import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerEmail: string;
  customerName?: string;
  items: string; // JSON string of order items
  shippingAddress: string; // JSON string
  paymentDetails: string; // JSON string
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  paymentStatus?: string;
  trackingNumber?: string;
  deliveredAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderStats {
  totalOrders: number;
  pendingOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
}

// Hook for admin to fetch all orders with filtering
export const useAdminOrders = (filters?: {
  status?: string;
  paymentStatus?: string;
  search?: string;
  limit?: number;
}) => {
  return useQuery({
    queryKey: ['admin-orders', filters],
    queryFn: async (): Promise<{ orders: Order[]; stats: OrderStats }> => {
      const params: Record<string, string> = {};
      
      if (filters?.status && filters.status !== 'All') {
        params.status = filters.status;
      }
      if (filters?.paymentStatus && filters.paymentStatus !== 'All') {
        params.paymentStatus = filters.paymentStatus;
      }
      if (filters?.search) {
        params.search = filters.search;
      }
      if (filters?.limit) {
        params.limit = filters.limit.toString();
      }

      return apiClient.get<{ orders: Order[]; stats: OrderStats }>(
        '/api/admin/orders', 
        Object.keys(params).length > 0 ? params : undefined
      );
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Hook for updating order status
export const useUpdateOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: {
      orderId: string;
      status?: string;
      paymentStatus?: string;
      trackingNumber?: string;
      notes?: string;
    }) => {
      return await apiClient.patch<{ order: Order }>('/api/admin/orders', data);
    },
    onSuccess: () => {
      // Invalidate all admin order queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    },
  });
};

// Utility functions for parsing order data (not hooks)
export const parseOrderItems = (itemsJson: string) => {
  try {
    return JSON.parse(itemsJson) as Array<{
      productId: string;
      productName: string;
      productSku: string;
      price: number;
      quantity: number;
      totalAmount: number;
    }>;
  } catch (error) {
    console.error('Error parsing order items:', error);
    return [];
  }
};

export const parseShippingAddress = (addressJson: string) => {
  try {
    return JSON.parse(addressJson) as {
      fullName: string;
      address1: string;
      address2?: string;
      city: string;
      state: string;
      postalCode: string;
      country: string;
      phone?: string;
    };
  } catch (error) {
    console.error('Error parsing shipping address:', error);
    return null;
  }
};