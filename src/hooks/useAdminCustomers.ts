import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface Customer {
  id: string;
  email: string;
  name: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string;
  status: 'active' | 'inactive';
  tier: 'bronze' | 'silver' | 'gold' | 'vip';
  orders: Array<{
    id: string;
    orderNumber: string;
    total: number;
    status: string;
    createdAt: string;
  }>;
}

export interface CustomerStats {
  totalCustomers: number;
  activeCustomers: number;
  totalRevenue: number;
  avgOrderValue: number;
  vipCustomers: number;
  goldCustomers: number;
}

// Hook for admin to fetch all customers
export const useAdminCustomers = (filters?: {
  search?: string;
  limit?: number;
}) => {
  return useQuery({
    queryKey: ['admin-customers', filters],
    queryFn: async (): Promise<{ customers: Customer[]; stats: CustomerStats }> => {
      const params: Record<string, string> = {};
      
      if (filters?.search) {
        params.search = filters.search;
      }
      if (filters?.limit) {
        params.limit = filters.limit.toString();
      }

      return apiClient.get<{ customers: Customer[]; stats: CustomerStats }>(
        '/api/admin/customers', 
        Object.keys(params).length > 0 ? params : undefined
      );
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};