import { NextRequest, NextResponse } from 'next/server';
import { client } from '@/services/database';
import { OrderService } from '@/lib/orders';
import type { Order, OrderFilters } from '@/lib/orders';

export async function POST(request: NextRequest) {
  try {
    const orderData = await request.json();

    // Generate order number
    const orderNumber = OrderService.generateOrderNumber();

    // Create order in database
    const order: Order = {
      ...orderData,
      id: crypto.randomUUID(),
      orderNumber,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Store in DynamoDB
    const result = await client.models.Order.create({
      id: order.id,
      orderNumber: order.orderNumber,
      userId: order.userId,
      customerEmail: order.customerEmail,
      items: JSON.stringify(order.items),
      shippingAddress: JSON.stringify(order.shippingAddress),
      paymentDetails: JSON.stringify(order.paymentDetails),
      subtotal: order.subtotal,
      tax: order.tax,
      shipping: order.shipping,
      total: order.total,
      status: order.status,
      notes: order.notes,
      trackingNumber: order.trackingNumber,
      deliveredAt: order.deliveredAt,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    });

    if (!result.data) {
      throw new Error('Failed to create order in database');
    }

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    const filters: OrderFilters = {
      status: searchParams.get('status') as any || undefined,
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
      customerEmail: searchParams.get('customerEmail') || undefined,
      orderNumber: searchParams.get('orderNumber') || undefined,
    };

    // Fetch orders from database
    let result;
    
    if (filters.orderNumber) {
      result = await client.models.Order.list({
        filter: { orderNumber: { eq: filters.orderNumber } }
      });
    } else if (filters.customerEmail) {
      result = await client.models.Order.list({
        filter: { customerEmail: { eq: filters.customerEmail } }
      });
    } else if (filters.status) {
      result = await client.models.Order.list({
        filter: { status: { eq: filters.status } }
      });
    } else {
      result = await client.models.Order.list({
        limit: 100 // Limit to prevent large responses
      });
    }

    // Transform database records to Order objects
    const orders: Order[] = result.data.map(record => ({
      id: record.id,
      orderNumber: record.orderNumber,
      userId: record.userId,
      customerEmail: record.customerEmail,
      items: JSON.parse(record.items || '[]'),
      shippingAddress: JSON.parse(record.shippingAddress || '{}'),
      paymentDetails: JSON.parse(record.paymentDetails || '{}'),
      subtotal: record.subtotal || 0,
      tax: record.tax || 0,
      shipping: record.shipping || 0,
      total: record.total || 0,
      status: record.status as any,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      deliveredAt: record.deliveredAt,
      trackingNumber: record.trackingNumber,
      notes: record.notes,
    }));

    return NextResponse.json(orders);
  } catch (error) {
    console.error('Get orders error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}