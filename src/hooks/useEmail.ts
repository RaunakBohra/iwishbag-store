import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { logError } from '@/lib/logger';
import type {
  OrderEmailData,
  PaymentEmailData,
  AuthEmailData,
  ReviewEmailData,
  InventoryEmailData
} from '@/lib/email';

// Email request types
interface OrderEmailRequest extends OrderEmailData {
  type: 'confirmation' | 'shipped' | 'delivered' | 'cancelled';
}

interface PaymentEmailRequest extends PaymentEmailData {
  type: 'success' | 'failed';
}

interface AuthEmailRequest extends AuthEmailData {
  type: 'welcome' | 'verification' | 'password-reset';
}

interface ReviewEmailRequest extends ReviewEmailData {
  type: 'review-submitted';
}

interface InventoryEmailRequest extends InventoryEmailData {
  type: 'low-inventory';
}

interface PlainEmailRequest {
  type: 'plain';
  recipientEmail: string;
  recipientName?: string;
  subject: string;
  body: string;
  htmlBody?: string;
}

type EmailRequest = 
  | OrderEmailRequest
  | PaymentEmailRequest
  | AuthEmailRequest
  | ReviewEmailRequest
  | InventoryEmailRequest
  | PlainEmailRequest;

interface EmailResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

// Email API client
const emailApi = {
  sendEmail: async (emailData: EmailRequest): Promise<EmailResponse> => {
    const response = await apiClient.post('/api/emails/send', emailData);
    return response.data;
  }
};

// Generic email sending hook
export const useSendEmail = () => {
  return useMutation({
    mutationFn: (emailData: EmailRequest) => emailApi.sendEmail(emailData),
    onError: (error) => {
      logError('Email sending failed', error as Error);
    },
  });
};

// Specialized hooks for different email types
export const useSendOrderEmail = () => {
  const sendEmail = useSendEmail();
  
  return {
    ...sendEmail,
    sendOrderConfirmation: (data: OrderEmailData) =>
      sendEmail.mutate({ ...data, type: 'confirmation' }),
    sendOrderShipped: (data: OrderEmailData) =>
      sendEmail.mutate({ ...data, type: 'shipped' }),
    sendOrderDelivered: (data: OrderEmailData) =>
      sendEmail.mutate({ ...data, type: 'delivered' }),
    sendOrderCancelled: (data: OrderEmailData) =>
      sendEmail.mutate({ ...data, type: 'cancelled' }),
  };
};

export const useSendPaymentEmail = () => {
  const sendEmail = useSendEmail();
  
  return {
    ...sendEmail,
    sendPaymentSuccess: (data: PaymentEmailData) =>
      sendEmail.mutate({ ...data, type: 'success' }),
    sendPaymentFailed: (data: PaymentEmailData) =>
      sendEmail.mutate({ ...data, type: 'failed' }),
  };
};

export const useSendAuthEmail = () => {
  const sendEmail = useSendEmail();
  
  return {
    ...sendEmail,
    sendWelcomeEmail: (data: AuthEmailData) =>
      sendEmail.mutate({ ...data, type: 'welcome' }),
    sendVerificationEmail: (data: AuthEmailData) =>
      sendEmail.mutate({ ...data, type: 'verification' }),
    sendPasswordResetEmail: (data: AuthEmailData) =>
      sendEmail.mutate({ ...data, type: 'password-reset' }),
  };
};

export const useSendReviewEmail = () => {
  const sendEmail = useSendEmail();
  
  return {
    ...sendEmail,
    sendReviewSubmitted: (data: ReviewEmailData) =>
      sendEmail.mutate({ ...data, type: 'review-submitted' }),
  };
};

export const useSendInventoryEmail = () => {
  const sendEmail = useSendEmail();
  
  return {
    ...sendEmail,
    sendLowInventoryAlert: (data: InventoryEmailData) =>
      sendEmail.mutate({ ...data, type: 'low-inventory' }),
  };
};

export const useSendPlainEmail = () => {
  const sendEmail = useSendEmail();
  
  return {
    ...sendEmail,
    sendPlainEmail: (data: Omit<PlainEmailRequest, 'type'>) =>
      sendEmail.mutate({ ...data, type: 'plain' }),
  };
};

// Utility functions for common email operations
export const getOrderEmailData = (order: any): OrderEmailData => {
  return {
    orderId: order.id,
    orderNumber: order.orderNumber || `IWB-${order.id.slice(-8)}`,
    recipientEmail: order.customerEmail,
    recipientName: order.customerName,
    customerName: order.customerName,
    orderTotal: order.totalAmount.toFixed(2),
    currency: order.currency || 'USD',
    items: order.items?.map((item: any) => ({
      name: item.name,
      quantity: item.quantity,
      price: item.price.toFixed(2),
      image: item.image,
    })) || [],
    shippingAddress: order.shippingAddress,
    trackingNumber: order.trackingNumber,
    estimatedDelivery: order.estimatedDelivery,
  };
};

export const getPaymentEmailData = (order: any, payment: any): PaymentEmailData => {
  return {
    orderId: order.id,
    recipientEmail: order.customerEmail,
    recipientName: order.customerName,
    amount: payment.amount.toFixed(2),
    currency: payment.currency || 'USD',
    paymentMethod: payment.method,
    transactionId: payment.transactionId,
    failureReason: payment.failureReason,
  };
};