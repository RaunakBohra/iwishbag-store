import { NextRequest, NextResponse } from 'next/server';
// import { getCurrentUser } from 'aws-amplify/auth/server'; // Not needed for this implementation
import { client } from '@/services/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const limit = searchParams.get('limit');

    // For customers, we'd typically get user data from Cognito
    // Since we don't have direct user management in our schema,
    // we'll extract customer data from orders for now
    
    const ordersResult = await client.models.Order.list({
      limit: limit ? parseInt(limit) : 100,
    });

    const orders = ordersResult.data;
    
    // Extract unique customers from orders
    const customerMap = new Map();
    
    orders.forEach(order => {
      const key = order.customerEmail;
      if (!customerMap.has(key)) {
        customerMap.set(key, {
          id: order.userId,
          email: order.customerEmail,
          name: order.customerName || 'Unknown Customer',
          totalOrders: 1,
          totalSpent: order.total || 0,
          lastOrderDate: order.createdAt,
          status: 'active',
          orders: [order]
        });
      } else {
        const customer = customerMap.get(key);
        customer.totalOrders += 1;
        customer.totalSpent += order.total || 0;
        customer.orders.push(order);
        // Update last order date if this order is more recent
        if (order.createdAt > customer.lastOrderDate) {
          customer.lastOrderDate = order.createdAt;
        }
      }
    });

    let customers = Array.from(customerMap.values());

    // Apply search filter
    if (search) {
      const searchTerm = search.toLowerCase();
      customers = customers.filter(customer =>
        customer.email.toLowerCase().includes(searchTerm) ||
        customer.name.toLowerCase().includes(searchTerm)
      );
    }

    // Sort by total spent descending
    customers.sort((a, b) => b.totalSpent - a.totalSpent);

    // Calculate stats
    const totalCustomers = customers.length;
    const activeCustomers = customers.filter(c => c.status === 'active').length;
    const totalRevenue = customers.reduce((sum, customer) => sum + customer.totalSpent, 0);
    const avgOrderValue = totalCustomers > 0 ? totalRevenue / customers.reduce((sum, c) => sum + c.totalOrders, 0) : 0;

    // Calculate customer tiers
    customers = customers.map(customer => ({
      ...customer,
      tier: customer.totalSpent >= 1000 ? 'vip' : 
            customer.totalSpent >= 500 ? 'gold' : 
            customer.totalSpent >= 100 ? 'silver' : 'bronze'
    }));

    return NextResponse.json({
      success: true,
      customers,
      stats: {
        totalCustomers,
        activeCustomers,
        totalRevenue,
        avgOrderValue,
        vipCustomers: customers.filter(c => c.tier === 'vip').length,
        goldCustomers: customers.filter(c => c.tier === 'gold').length,
      },
    });
  } catch (error) {
    console.error('Error fetching admin customers:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch customers', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}