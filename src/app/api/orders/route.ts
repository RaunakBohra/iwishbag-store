import { NextRequest, NextResponse } from 'next/server';
import { client } from '@/services/database';
import { OrderService } from '@/lib/orders';
import { OrderEmailService } from '@/lib/order-email-integration';
import { 
  validateRequestBody, 
  validateSearchParams, 
  createValidationErrorResponse,
  checkRateLimit,
  createRateLimitErrorResponse,
  createOrderSchema,
  searchParamsSchema
} from '@/lib/validation';
import { logApiError, logUserAction, logError } from '@/lib/logger';
import { HTTP_STATUS, SUCCESS_MESSAGES, ERROR_MESSAGES } from '@/lib/constants';
import type { Order, OrderFilters } from '@/lib/orders';

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientIP = request.ip || request.headers.get('x-forwarded-for') || 'unknown';
    if (!checkRateLimit(`order_create_${clientIP}`, 10, 60000)) { // 10 orders per minute max
      logApiError('Order creation rate limit exceeded', request);
      return createRateLimitErrorResponse();
    }

    // Validate request body
    const validation = await validateRequestBody(createOrderSchema)(request);
    if (!validation.success) {
      logApiError('Order validation failed', request, validation.error);
      return createValidationErrorResponse(validation.error!, validation.details);
    }

    const orderData = validation.data!;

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

    // Log successful order creation
    logUserAction('Order created successfully', order.userId, 'create_order');
    
    // Send order confirmation email (async, don't wait for completion)
    OrderEmailService.sendOrderConfirmation(order).catch((error) => {
      logError('Failed to send order confirmation email', error, { orderId: order.id });
    });
    
    return NextResponse.json(order, { status: HTTP_STATUS.CREATED });
  } catch (error) {
    logApiError('Order creation failed', request, error as Error);
    return NextResponse.json(
      { error: ERROR_MESSAGES.INTERNAL_ERROR },
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const clientIP = request.ip || request.headers.get('x-forwarded-for') || 'unknown';
    if (!checkRateLimit(`order_list_${clientIP}`, 50, 60000)) { // 50 requests per minute max
      logApiError('Order listing rate limit exceeded', request);
      return createRateLimitErrorResponse();
    }

    const { searchParams } = new URL(request.url);
    
    // Validate search parameters
    const paramValidation = validateSearchParams(searchParamsSchema, searchParams);
    if (!paramValidation.success) {
      logApiError('Order search parameters validation failed', request, paramValidation.error);
      return createValidationErrorResponse(paramValidation.error!, paramValidation.details);
    }
    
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
    logApiError('Order listing failed', request, error as Error);
    return NextResponse.json(
      { error: ERROR_MESSAGES.INTERNAL_ERROR },
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}