import { SESClient, SendEmailCommand, SendTemplatedEmailCommand } from '@aws-sdk/client-ses';
import { logError, logInfo } from './logger';
import { CACHE_CONFIG } from './constants';

// Initialize SES client
const sesClient = new SESClient({
  region: process.env.AWS_REGION || 'ap-southeast-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  }
});

// Email templates configuration
export const EMAIL_TEMPLATES = {
  ORDER_CONFIRMATION: 'iwishbag-order-confirmation',
  ORDER_SHIPPED: 'iwishbag-order-shipped',
  ORDER_DELIVERED: 'iwishbag-order-delivered',
  ORDER_CANCELLED: 'iwishbag-order-cancelled',
  PAYMENT_SUCCESS: 'iwishbag-payment-success',
  PAYMENT_FAILED: 'iwishbag-payment-failed',
  PASSWORD_RESET: 'iwishbag-password-reset',
  ACCOUNT_VERIFICATION: 'iwishbag-account-verification',
  REVIEW_SUBMITTED: 'iwishbag-review-submitted',
  LOW_INVENTORY: 'iwishbag-low-inventory-alert',
  WELCOME: 'iwishbag-welcome',
  NEWSLETTER: 'iwishbag-newsletter'
} as const;

// Email types
export type EmailTemplateType = typeof EMAIL_TEMPLATES[keyof typeof EMAIL_TEMPLATES];

// Email interfaces
export interface EmailRecipient {
  email: string;
  name?: string;
}

export interface BaseEmailData {
  recipientEmail: string;
  recipientName?: string;
  subject?: string;
}

export interface OrderEmailData extends BaseEmailData {
  orderId: string;
  orderNumber: string;
  customerName: string;
  orderTotal: string;
  currency: string;
  items: Array<{
    name: string;
    quantity: number;
    price: string;
    image?: string;
  }>;
  shippingAddress?: {
    name: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  trackingNumber?: string;
  estimatedDelivery?: string;
}

export interface PaymentEmailData extends BaseEmailData {
  orderId: string;
  amount: string;
  currency: string;
  paymentMethod: string;
  transactionId?: string;
  failureReason?: string;
}

export interface AuthEmailData extends BaseEmailData {
  verificationCode?: string;
  resetToken?: string;
  resetUrl?: string;
}

export interface ReviewEmailData extends BaseEmailData {
  productName: string;
  productUrl: string;
  reviewTitle: string;
  rating: number;
}

export interface InventoryEmailData extends BaseEmailData {
  productName: string;
  sku: string;
  currentStock: number;
  minimumStock: number;
  productUrl: string;
}

// Email service class
class EmailService {
  private readonly fromEmail = process.env.NEXT_PUBLIC_APP_DOMAIN === 'iwishbag.store' 
    ? 'noreply@iwishbag.store' 
    : 'noreply@iwishbag.com';
  private readonly fromName = 'iwishBag Store';

  // Rate limiting for email sending
  private emailQueue: Map<string, number> = new Map();
  private readonly maxEmailsPerHour = 100;

  private canSendEmail(recipientEmail: string): boolean {
    const now = Date.now();
    const hourAgo = now - (60 * 60 * 1000);
    const emailKey = `email_${recipientEmail}`;
    
    // Clean old entries
    for (const [key, timestamp] of this.emailQueue.entries()) {
      if (timestamp < hourAgo) {
        this.emailQueue.delete(key);
      }
    }

    // Check rate limit
    const recentEmails = Array.from(this.emailQueue.values())
      .filter(timestamp => timestamp > hourAgo);
    
    if (recentEmails.length >= this.maxEmailsPerHour) {
      logError(`Email rate limit exceeded for ${recipientEmail}`);
      return false;
    }

    return true;
  }

  private logEmailSent(recipientEmail: string): void {
    this.emailQueue.set(`email_${recipientEmail}`, Date.now());
  }

  // Send templated email
  async sendTemplatedEmail(
    templateName: EmailTemplateType,
    templateData: any,
    recipient: EmailRecipient,
    subject?: string
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      if (!this.canSendEmail(recipient.email)) {
        return { success: false, error: 'Rate limit exceeded' };
      }

      const command = new SendTemplatedEmailCommand({
        Source: `${this.fromName} <${this.fromEmail}>`,
        Destination: {
          ToAddresses: [recipient.email],
        },
        Template: templateName,
        TemplateData: JSON.stringify({
          recipientName: recipient.name || 'Customer',
          ...templateData
        }),
        DefaultTemplateData: JSON.stringify({
          recipientName: 'Customer',
          subject: subject || 'iwishBag Notification'
        })
      });

      const result = await sesClient.send(command);
      this.logEmailSent(recipient.email);
      
      logInfo('Email sent successfully', {
        messageId: result.MessageId,
        recipient: recipient.email,
        template: templateName
      });

      return { success: true, messageId: result.MessageId };
    } catch (error) {
      logError('Failed to send templated email', error as Error, {
        recipient: recipient.email,
        template: templateName
      });
      return { success: false, error: (error as Error).message };
    }
  }

  // Send plain email
  async sendPlainEmail(
    to: EmailRecipient,
    subject: string,
    body: string,
    htmlBody?: string
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      if (!this.canSendEmail(to.email)) {
        return { success: false, error: 'Rate limit exceeded' };
      }

      const command = new SendEmailCommand({
        Source: `${this.fromName} <${this.fromEmail}>`,
        Destination: {
          ToAddresses: [to.email],
        },
        Message: {
          Subject: {
            Data: subject,
            Charset: 'UTF-8',
          },
          Body: {
            Text: {
              Data: body,
              Charset: 'UTF-8',
            },
            ...(htmlBody && {
              Html: {
                Data: htmlBody,
                Charset: 'UTF-8',
              },
            }),
          },
        },
      });

      const result = await sesClient.send(command);
      this.logEmailSent(to.email);
      
      logInfo('Plain email sent successfully', {
        messageId: result.MessageId,
        recipient: to.email,
        subject
      });

      return { success: true, messageId: result.MessageId };
    } catch (error) {
      logError('Failed to send plain email', error as Error, {
        recipient: to.email,
        subject
      });
      return { success: false, error: (error as Error).message };
    }
  }

  // Order-related emails
  async sendOrderConfirmation(data: OrderEmailData): Promise<{ success: boolean; error?: string }> {
    const result = await this.sendTemplatedEmail(
      EMAIL_TEMPLATES.ORDER_CONFIRMATION,
      data,
      { email: data.recipientEmail, name: data.recipientName },
      `Order Confirmation - ${data.orderNumber}`
    );
    return { success: result.success, error: result.error };
  }

  async sendOrderShipped(data: OrderEmailData): Promise<{ success: boolean; error?: string }> {
    const result = await this.sendTemplatedEmail(
      EMAIL_TEMPLATES.ORDER_SHIPPED,
      data,
      { email: data.recipientEmail, name: data.recipientName },
      `Your Order Has Shipped - ${data.orderNumber}`
    );
    return { success: result.success, error: result.error };
  }

  async sendOrderDelivered(data: OrderEmailData): Promise<{ success: boolean; error?: string }> {
    const result = await this.sendTemplatedEmail(
      EMAIL_TEMPLATES.ORDER_DELIVERED,
      data,
      { email: data.recipientEmail, name: data.recipientName },
      `Order Delivered - ${data.orderNumber}`
    );
    return { success: result.success, error: result.error };
  }

  async sendOrderCancelled(data: OrderEmailData): Promise<{ success: boolean; error?: string }> {
    const result = await this.sendTemplatedEmail(
      EMAIL_TEMPLATES.ORDER_CANCELLED,
      data,
      { email: data.recipientEmail, name: data.recipientName },
      `Order Cancelled - ${data.orderNumber}`
    );
    return { success: result.success, error: result.error };
  }

  // Payment-related emails
  async sendPaymentSuccess(data: PaymentEmailData): Promise<{ success: boolean; error?: string }> {
    const result = await this.sendTemplatedEmail(
      EMAIL_TEMPLATES.PAYMENT_SUCCESS,
      data,
      { email: data.recipientEmail, name: data.recipientName },
      `Payment Successful - ${data.amount} ${data.currency}`
    );
    return { success: result.success, error: result.error };
  }

  async sendPaymentFailed(data: PaymentEmailData): Promise<{ success: boolean; error?: string }> {
    const result = await this.sendTemplatedEmail(
      EMAIL_TEMPLATES.PAYMENT_FAILED,
      data,
      { email: data.recipientEmail, name: data.recipientName },
      `Payment Failed - Please Try Again`
    );
    return { success: result.success, error: result.error };
  }

  // Authentication emails
  async sendWelcomeEmail(data: AuthEmailData): Promise<{ success: boolean; error?: string }> {
    const result = await this.sendTemplatedEmail(
      EMAIL_TEMPLATES.WELCOME,
      data,
      { email: data.recipientEmail, name: data.recipientName },
      `Welcome to iwishBag!`
    );
    return { success: result.success, error: result.error };
  }

  async sendAccountVerification(data: AuthEmailData): Promise<{ success: boolean; error?: string }> {
    const result = await this.sendTemplatedEmail(
      EMAIL_TEMPLATES.ACCOUNT_VERIFICATION,
      data,
      { email: data.recipientEmail, name: data.recipientName },
      `Verify Your iwishBag Account`
    );
    return { success: result.success, error: result.error };
  }

  async sendPasswordReset(data: AuthEmailData): Promise<{ success: boolean; error?: string }> {
    const result = await this.sendTemplatedEmail(
      EMAIL_TEMPLATES.PASSWORD_RESET,
      data,
      { email: data.recipientEmail, name: data.recipientName },
      `Reset Your iwishBag Password`
    );
    return { success: result.success, error: result.error };
  }

  // Review emails
  async sendReviewSubmitted(data: ReviewEmailData): Promise<{ success: boolean; error?: string }> {
    const result = await this.sendTemplatedEmail(
      EMAIL_TEMPLATES.REVIEW_SUBMITTED,
      data,
      { email: data.recipientEmail, name: data.recipientName },
      `Thank You for Your Review!`
    );
    return { success: result.success, error: result.error };
  }

  // Admin emails
  async sendLowInventoryAlert(data: InventoryEmailData): Promise<{ success: boolean; error?: string }> {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@iwishbag.com';
    const result = await this.sendTemplatedEmail(
      EMAIL_TEMPLATES.LOW_INVENTORY,
      data,
      { email: adminEmail, name: 'Admin' },
      `Low Inventory Alert - ${data.productName}`
    );
    return { success: result.success, error: result.error };
  }
}

// Export singleton instance
export const emailService = new EmailService();

// Utility functions for common email operations
export const sendOrderEmail = async (
  type: 'confirmation' | 'shipped' | 'delivered' | 'cancelled',
  orderData: OrderEmailData
) => {
  switch (type) {
    case 'confirmation':
      return emailService.sendOrderConfirmation(orderData);
    case 'shipped':
      return emailService.sendOrderShipped(orderData);
    case 'delivered':
      return emailService.sendOrderDelivered(orderData);
    case 'cancelled':
      return emailService.sendOrderCancelled(orderData);
    default:
      return { success: false, error: 'Invalid email type' };
  }
};