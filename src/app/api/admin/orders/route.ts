import { NextRequest, NextResponse } from 'next/server';
// Simplified version for testing

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const paymentStatus = searchParams.get('paymentStatus');
    const limit = searchParams.get('limit');
    const search = searchParams.get('search');

    // For now, return mock orders data for testing
    const mockOrders = [
      {
        id: '1',
        orderNumber: 'ORD-001',
        userId: 'user1',
        customerEmail: 'john.doe@email.com',
        customerName: 'John Doe',
        items: JSON.stringify([
          { productId: '1', productName: 'Premium Wireless Headphones', quantity: 1, price: 199.99, totalAmount: 199.99 }
        ]),
        shippingAddress: JSON.stringify({
          fullName: 'John Doe',
          address1: '123 Main St',
          city: 'New York',
          state: 'NY',
          postalCode: '10001',
          country: 'US'
        }),
        paymentDetails: JSON.stringify({ method: 'credit_card' }),
        subtotal: 199.99,
        tax: 20.00,
        shipping: 10.00,
        total: 229.99,
        status: 'pending',
        paymentStatus: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: '2',
        orderNumber: 'ORD-002',
        userId: 'user2',
        customerEmail: 'jane.smith@email.com',
        customerName: 'Jane Smith',
        items: JSON.stringify([
          { productId: '2', productName: 'Smart Fitness Watch', quantity: 1, price: 299.99, totalAmount: 299.99 }
        ]),
        shippingAddress: JSON.stringify({
          fullName: 'Jane Smith',
          address1: '456 Oak Ave',
          city: 'Los Angeles',
          state: 'CA',
          postalCode: '90210',
          country: 'US'
        }),
        paymentDetails: JSON.stringify({ method: 'paypal' }),
        subtotal: 299.99,
        tax: 30.00,
        shipping: 15.00,
        total: 344.99,
        status: 'shipped',
        paymentStatus: 'paid',
        trackingNumber: 'TRK123456',
        createdAt: new Date(Date.now() - 86400000).toISOString(), // Yesterday
        updatedAt: new Date(Date.now() - 86400000).toISOString()
      }
    ];

    let orders = mockOrders;

    // Apply additional filters
    if (paymentStatus && paymentStatus !== 'All') {
      orders = orders.filter(order => order.paymentStatus === paymentStatus);
    }

    if (search) {
      const searchTerm = search.toLowerCase();
      orders = orders.filter(order =>
        order.orderNumber.toLowerCase().includes(searchTerm) ||
        order.customerEmail.toLowerCase().includes(searchTerm) ||
        order.customerName?.toLowerCase().includes(searchTerm)
      );
    }

    // Calculate stats
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    const processingOrders = orders.filter(o => o.status === 'processing').length;
    const shippedOrders = orders.filter(o => o.status === 'shipped').length;
    const deliveredOrders = orders.filter(o => o.status === 'delivered').length;
    const totalRevenue = orders
      .filter(o => o.paymentStatus === 'paid')
      .reduce((sum, order) => sum + (order.total || 0), 0);

    return NextResponse.json({
      success: true,
      orders,
      stats: {
        totalOrders,
        pendingOrders,
        processingOrders,
        shippedOrders,
        deliveredOrders,
        totalRevenue,
      },
    });
  } catch (error) {
    console.error('Error fetching admin orders:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch orders', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, status, paymentStatus, trackingNumber, notes } = body;

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: 'Order ID is required' },
        { status: 400 }
      );
    }

    // Update order
    const updateData: {
      id: string;
      status?: string;
      paymentStatus?: string;
      trackingNumber?: string;
      notes?: string;
      deliveredAt?: string;
    } = {
      id: orderId,
    };

    if (status) updateData.status = status;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (trackingNumber) updateData.trackingNumber = trackingNumber;
    if (notes) updateData.notes = notes;
    if (status === 'delivered') updateData.deliveredAt = new Date().toISOString();

    // For now, just return success with mock data
    const updatedOrder = {
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      order: updatedOrder,
    });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to update order', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}