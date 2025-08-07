import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface Analytics {
  overview: {
    totalRevenue: number;
    recentRevenue: number;
    totalOrders: number;
    recentOrdersCount: number;
    totalCustomers: number;
    newCustomers: number;
    avgOrderValue: number;
    conversionRate: number;
  };
  products: {
    totalProducts: number;
    activeProducts: number;
    featuredProducts: number;
    outOfStockProducts: number;
    lowStockProducts: number;
    totalInventoryValue: number;
    topProducts: Array<{
      id: string;
      name: string;
      sku: string;
      price: number;
      quantity: number;
      totalValue: number;
    }>;
  };
  orders: {
    total: number;
    pending: number;
    completed: number;
    statusBreakdown: Record<string, number>;
  };
  customers: {
    total: number;
    new: number;
    returningRate: number;
  };
  categories: Record<string, { count: number; value: number }>;
  revenueTrend: Array<{
    date: string;
    revenue: number;
  }>;
  paymentMethods: Record<string, number>;
  performance: {
    inventoryTurnover: number;
    avgDaysToFulfill: number;
    returnRate: number;
    satisfactionScore: number;
  };
}

// Hook for admin analytics
export const useAdminAnalytics = (period: string = '30') => {
  return useQuery({
    queryKey: ['admin-analytics', period],
    queryFn: async (): Promise<{ analytics: Analytics }> => {
      return apiClient.get<{ analytics: Analytics }>(
        '/api/admin/analytics',
        { period }
      );
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 20 * 60 * 1000, // 20 minutes
  });
};