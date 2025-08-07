import { NextRequest, NextResponse } from 'next/server';
import { client } from '@/services/database';
import { OrderService } from '@/lib/orders';
import type { Order } from '@/lib/orders';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { reason } = await request.json();

    // First, get the current order
    const currentOrder = await client.models.Order.get({ id });
    
    if (!currentOrder.data) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    const record = currentOrder.data;
    const currentStatus = record.status as any;

    // Check if order can be cancelled
    if (!OrderService.canCancelOrder(currentStatus)) {
      return NextResponse.json(
        { error: `Order cannot be cancelled. Current status: ${currentStatus}` },
        { status: 400 }
      );
    }

    // Update order to cancelled status
    const result = await client.models.Order.update({
      id,
      status: 'cancelled',
      notes: reason ? `Cancelled: ${reason}` : 'Order cancelled by customer',
      updatedAt: new Date().toISOString(),
    });

    if (!result.data) {
      throw new Error('Failed to cancel order');
    }

    // Return cancelled order
    const updatedRecord = result.data;
    const cancelledOrder: Order = {
      id: updatedRecord.id,
      orderNumber: updatedRecord.orderNumber,
      userId: updatedRecord.userId,
      customerEmail: updatedRecord.customerEmail,
      items: JSON.parse(updatedRecord.items || '[]'),
      shippingAddress: JSON.parse(updatedRecord.shippingAddress || '{}'),
      paymentDetails: JSON.parse(updatedRecord.paymentDetails || '{}'),
      subtotal: updatedRecord.subtotal || 0,
      tax: updatedRecord.tax || 0,
      shipping: updatedRecord.shipping || 0,
      total: updatedRecord.total || 0,
      status: 'cancelled',
      createdAt: updatedRecord.createdAt,
      updatedAt: updatedRecord.updatedAt,
      deliveredAt: updatedRecord.deliveredAt,
      trackingNumber: updatedRecord.trackingNumber,
      notes: updatedRecord.notes,
    };

    return NextResponse.json(cancelledOrder);
  } catch (error) {
    console.error('Cancel order error:', error);
    return NextResponse.json(
      { error: 'Failed to cancel order' },
      { status: 500 }
    );
  }
}