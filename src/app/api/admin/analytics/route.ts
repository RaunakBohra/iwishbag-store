import { NextRequest, NextResponse } from 'next/server';
import { client } from '@/services/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '30'; // days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    // Fetch all data concurrently
    const [productsResult, ordersResult, categoriesResult] = await Promise.all([
      client.models.Product.list(),
      client.models.Order.list(),
      client.models.Category.list()
    ]);

    const products = productsResult.data;
    const orders = ordersResult.data;
    const categories = categoriesResult.data;

    // Filter orders by date range
    const recentOrders = orders.filter(order => 
      new Date(order.createdAt) >= startDate
    );

    // Product Analytics
    const totalProducts = products.length;
    const activeProducts = products.filter(p => p.isActive).length;
    const featuredProducts = products.filter(p => p.isFeatured).length;
    const outOfStockProducts = products.filter(p => (p.quantity || 0) === 0).length;
    const lowStockProducts = products.filter(p => (p.quantity || 0) <= 10 && (p.quantity || 0) > 0).length;
    
    const totalInventoryValue = products.reduce((sum, product) => {
      return sum + (product.price * (product.quantity || 0));
    }, 0);

    // Order Analytics
    const totalOrders = orders.length;
    const recentOrdersCount = recentOrders.length;
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    const completedOrders = orders.filter(o => o.status === 'delivered').length;
    
    const totalRevenue = orders
      .filter(o => o.paymentStatus === 'paid')
      .reduce((sum, order) => sum + (order.total || 0), 0);
    
    const recentRevenue = recentOrders
      .filter(o => o.paymentStatus === 'paid')
      .reduce((sum, order) => sum + (order.total || 0), 0);

    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Customer Analytics (derived from orders)
    const customerEmails = new Set(orders.map(o => o.customerEmail));
    const totalCustomers = customerEmails.size;
    
    const recentCustomers = new Set(recentOrders.map(o => o.customerEmail));
    const newCustomers = recentCustomers.size;

    // Category Analytics
    const categoryMap = new Map(categories.map(cat => [cat.id, cat.name]));
    const categoryStats = products.reduce((acc, product) => {
      const categoryName = categoryMap.get(product.categoryId || '') || 'Uncategorized';
      if (!acc[categoryName]) {
        acc[categoryName] = { count: 0, value: 0 };
      }
      acc[categoryName].count += 1;
      acc[categoryName].value += product.price * (product.quantity || 0);
      return acc;
    }, {} as Record<string, { count: number; value: number }>);

    // Sales by Status
    const orderStatusStats = orders.reduce((acc, order) => {
      const status = order.status || 'pending';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Top Products (by quantity sold - simulated)
    const topProducts = products
      .filter(p => p.isActive)
      .sort((a, b) => (b.quantity || 0) - (a.quantity || 0))
      .slice(0, 5)
      .map(product => ({
        id: product.id,
        name: product.name,
        sku: product.sku,
        price: product.price,
        quantity: product.quantity || 0,
        totalValue: product.price * (product.quantity || 0)
      }));

    // Revenue Trend (daily for the period)
    const revenueTrend = [];
    const dailyRevenue = new Map();
    
    recentOrders.forEach(order => {
      if (order.paymentStatus === 'paid') {
        const date = new Date(order.createdAt).toISOString().split('T')[0];
        dailyRevenue.set(date, (dailyRevenue.get(date) || 0) + (order.total || 0));
      }
    });

    // Fill in missing dates with 0
    for (let d = new Date(startDate); d <= new Date(); d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      revenueTrend.push({
        date: dateStr,
        revenue: dailyRevenue.get(dateStr) || 0
      });
    }

    // Payment Method Stats
    const paymentMethods = orders.reduce((acc, order) => {
      // Extract payment method from paymentDetails JSON
      try {
        const paymentDetails = JSON.parse(order.paymentDetails || '{}');
        const method = paymentDetails.method || 'unknown';
        acc[method] = (acc[method] || 0) + 1;
      } catch {
        acc['unknown'] = (acc['unknown'] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    return NextResponse.json({
      success: true,
      analytics: {
        // Overview Stats
        overview: {
          totalRevenue,
          recentRevenue,
          totalOrders,
          recentOrdersCount,
          totalCustomers,
          newCustomers,
          avgOrderValue,
          conversionRate: totalCustomers > 0 ? (totalOrders / totalCustomers) : 0
        },
        
        // Product Stats
        products: {
          totalProducts,
          activeProducts,
          featuredProducts,
          outOfStockProducts,
          lowStockProducts,
          totalInventoryValue,
          topProducts
        },
        
        // Order Stats
        orders: {
          total: totalOrders,
          pending: pendingOrders,
          completed: completedOrders,
          statusBreakdown: orderStatusStats
        },
        
        // Customer Stats
        customers: {
          total: totalCustomers,
          new: newCustomers,
          returningRate: totalCustomers > 0 ? ((totalOrders - totalCustomers) / totalCustomers * 100) : 0
        },
        
        // Category Breakdown
        categories: categoryStats,
        
        // Revenue Trend
        revenueTrend,
        
        // Payment Methods
        paymentMethods,
        
        // Performance Metrics
        performance: {
          inventoryTurnover: totalInventoryValue > 0 ? (totalRevenue / totalInventoryValue) : 0,
          avgDaysToFulfill: 3, // Placeholder
          returnRate: 5.2, // Placeholder
          satisfactionScore: 4.7 // Placeholder
        }
      }
    });
  } catch (error) {
    console.error('Error fetching admin analytics:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch analytics', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}