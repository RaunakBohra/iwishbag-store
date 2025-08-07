import { NextRequest, NextResponse } from 'next/server';
import { client } from '@/services/database';
import type { Order } from '@/lib/orders';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const result = await client.models.Order.get({ id });

    if (!result.data) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    const record = result.data;
    const order: Order = {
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
    };

    return NextResponse.json(order);
  } catch (error) {
    console.error('Get order error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}