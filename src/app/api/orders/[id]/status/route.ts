import { NextRequest, NextResponse } from 'next/server';
import { client } from '@/services/database';
import { OrderEmailService } from '@/lib/order-email-integration';
import { logError } from '@/lib/logger';
import type { OrderStatus, Order } from '@/lib/orders';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { status, trackingNumber, notes } = await request.json();

    // First, get the current order
    const currentOrder = await client.models.Order.get({ id });
    
    if (!currentOrder.data) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Update order status and fields
    const updateData: any = {
      id,
      status: status as OrderStatus,
      updatedAt: new Date().toISOString(),
    };

    if (trackingNumber) {
      updateData.trackingNumber = trackingNumber;
    }

    if (notes) {
      updateData.notes = notes;
    }

    // If status is delivered, set deliveredAt
    if (status === 'delivered') {
      updateData.deliveredAt = new Date().toISOString();
    }

    const result = await client.models.Order.update(updateData);

    if (!result.data) {
      throw new Error('Failed to update order status');
    }

    // Return updated order
    const record = result.data;
    const updatedOrder: Order = {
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
      status: record.status as OrderStatus,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      deliveredAt: record.deliveredAt,
      trackingNumber: record.trackingNumber,
      notes: record.notes,
    };

    // Send email notification for status change (async, don't wait for completion)
    const oldStatus = currentOrder.data.status as OrderStatus;
    const newStatus = status as OrderStatus;
    
    OrderEmailService.handleOrderStatusChange(updatedOrder, oldStatus, newStatus).catch((error) => {
      logError('Failed to send order status change email', error, { 
        orderId: updatedOrder.id, 
        oldStatus, 
        newStatus 
      });
    });

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error('Update order status error:', error);
    return NextResponse.json(
      { error: 'Failed to update order status' },
      { status: 500 }
    );
  }
}