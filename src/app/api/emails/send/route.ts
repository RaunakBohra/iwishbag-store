import { NextRequest, NextResponse } from 'next/server';
import { 
  validateRequestBody, 
  createValidationErrorResponse,
  checkRateLimit,
  createRateLimitErrorResponse,
} from '@/lib/validation';
import { logApiError, logUserAction } from '@/lib/logger';
import { HTTP_STATUS, ERROR_MESSAGES } from '@/lib/constants';
import { emailService } from '@/lib/email';
import { z } from 'zod';

// Email validation schemas
const orderEmailSchema = z.object({
  type: z.enum(['confirmation', 'shipped', 'delivered', 'cancelled']),
  orderId: z.string().uuid(),
  orderNumber: z.string().min(1),
  recipientEmail: z.string().email(),
  recipientName: z.string().optional(),
  customerName: z.string().min(1),
  orderTotal: z.string().min(1),
  currency: z.string().length(3),
  items: z.array(z.object({
    name: z.string().min(1),
    quantity: z.number().min(1),
    price: z.string().min(1),
    image: z.string().url().optional(),
  })).min(1),
  shippingAddress: z.object({
    name: z.string().min(1),
    line1: z.string().min(1),
    line2: z.string().optional(),
    city: z.string().min(1),
    state: z.string().min(1),
    postalCode: z.string().min(1),
    country: z.string().length(2),
  }).optional(),
  trackingNumber: z.string().optional(),
  estimatedDelivery: z.string().optional(),
});

const paymentEmailSchema = z.object({
  type: z.enum(['success', 'failed']),
  orderId: z.string().uuid(),
  recipientEmail: z.string().email(),
  recipientName: z.string().optional(),
  amount: z.string().min(1),
  currency: z.string().length(3),
  paymentMethod: z.string().min(1),
  transactionId: z.string().optional(),
  failureReason: z.string().optional(),
});

const authEmailSchema = z.object({
  type: z.enum(['welcome', 'verification', 'password-reset']),
  recipientEmail: z.string().email(),
  recipientName: z.string().optional(),
  verificationCode: z.string().optional(),
  resetToken: z.string().optional(),
  resetUrl: z.string().url().optional(),
});

const reviewEmailSchema = z.object({
  type: z.literal('review-submitted'),
  recipientEmail: z.string().email(),
  recipientName: z.string().optional(),
  productName: z.string().min(1),
  productUrl: z.string().url(),
  reviewTitle: z.string().min(1),
  rating: z.number().min(1).max(5),
});

const inventoryEmailSchema = z.object({
  type: z.literal('low-inventory'),
  recipientEmail: z.string().email(),
  recipientName: z.string().optional(),
  productName: z.string().min(1),
  sku: z.string().min(1),
  currentStock: z.number().min(0),
  minimumStock: z.number().min(1),
  productUrl: z.string().url(),
});

const plainEmailSchema = z.object({
  type: z.literal('plain'),
  recipientEmail: z.string().email(),
  recipientName: z.string().optional(),
  subject: z.string().min(1).max(200),
  body: z.string().min(10).max(10000),
  htmlBody: z.string().optional(),
});

const emailRequestSchema = z.discriminatedUnion('type', [
  orderEmailSchema,
  paymentEmailSchema,
  authEmailSchema,
  reviewEmailSchema,
  inventoryEmailSchema,
  plainEmailSchema,
]);

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientIP = request.ip || request.headers.get('x-forwarded-for') || 'unknown';
    if (!checkRateLimit(`email_send_${clientIP}`, 10, 300000)) { // 10 emails per 5 minutes
      logApiError('Email sending rate limit exceeded', request);
      return createRateLimitErrorResponse();
    }

    // Validate request body
    const validation = await validateRequestBody(emailRequestSchema)(request);
    if (!validation.success) {
      logApiError('Email request validation failed', request, validation.error);
      return createValidationErrorResponse(validation.error!, validation.details);
    }

    const emailData = validation.data!;

    // TODO: In production, add authentication check
    // const currentUser = await getCurrentUser(request);
    // if (!currentUser || !currentUser.isAdmin) {
    //   return NextResponse.json(
    //     { error: 'Unauthorized to send emails' },
    //     { status: HTTP_STATUS.UNAUTHORIZED }
    //   );
    // }

    let result;

    // Send email based on type
    switch (emailData.type) {
      case 'confirmation':
        result = await emailService.sendOrderConfirmation(emailData as any);
        break;
        
      case 'shipped':
        result = await emailService.sendOrderShipped(emailData as any);
        break;
        
      case 'delivered':
        result = await emailService.sendOrderDelivered(emailData as any);
        break;
        
      case 'cancelled':
        result = await emailService.sendOrderCancelled(emailData as any);
        break;

      case 'success':
        result = await emailService.sendPaymentSuccess(emailData as any);
        break;

      case 'failed':
        result = await emailService.sendPaymentFailed(emailData as any);
        break;

      case 'welcome':
        result = await emailService.sendWelcomeEmail(emailData as any);
        break;

      case 'verification':
        result = await emailService.sendAccountVerification(emailData as any);
        break;

      case 'password-reset':
        result = await emailService.sendPasswordReset(emailData as any);
        break;

      case 'review-submitted':
        result = await emailService.sendReviewSubmitted(emailData as any);
        break;

      case 'low-inventory':
        result = await emailService.sendLowInventoryAlert(emailData as any);
        break;

      case 'plain':
        result = await emailService.sendPlainEmail(
          { email: emailData.recipientEmail, name: emailData.recipientName },
          emailData.subject,
          emailData.body,
          emailData.htmlBody
        );
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid email type' },
          { status: HTTP_STATUS.BAD_REQUEST }
        );
    }

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to send email' },
        { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
      );
    }

    logUserAction('Email sent', 'system', 'send_email', {
      type: emailData.type,
      recipient: emailData.recipientEmail
    });

    return NextResponse.json({
      success: true,
      messageId: result.messageId || result.error
    });

  } catch (error) {
    logApiError('Email sending failed', request, error as Error);
    return NextResponse.json(
      { error: ERROR_MESSAGES.INTERNAL_ERROR },
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}