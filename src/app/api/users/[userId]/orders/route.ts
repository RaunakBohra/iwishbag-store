import { NextRequest, NextResponse } from 'next/server';
import { client } from '@/services/database';
import type { Order, OrderFilters } from '@/lib/orders';

export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const { userId } = params;
    const { searchParams } = new URL(request.url);
    
    const filters: OrderFilters = {
      status: searchParams.get('status') as any || undefined,
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
    };

    // Fetch user's orders from database
    let result;
    
    if (filters.status) {
      result = await client.models.Order.list({
        filter: { 
          and: [
            { userId: { eq: userId } },
            { status: { eq: filters.status } }
          ]
        }
      });
    } else {
      result = await client.models.Order.list({
        filter: { userId: { eq: userId } },
        limit: 50 // Reasonable limit for user orders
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

    // Sort by creation date (newest first)
    orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json(orders);
  } catch (error) {
    console.error('Get user orders error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user orders' },
      { status: 500 }
    );
  }
}