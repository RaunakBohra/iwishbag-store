// Order Email Integration Service
// Handles automatic email sending for order lifecycle events

import { emailService, type OrderEmailData, type PaymentEmailData } from './email';
import { logInfo, logError } from './logger';
import type { Order, OrderStatus } from './orders';

export class OrderEmailService {
  /**
   * Send order confirmation email when order is created
   */
  static async sendOrderConfirmation(order: Order): Promise<void> {
    try {
      const emailData: OrderEmailData = {
        orderId: order.id,
        orderNumber: order.orderNumber,
        recipientEmail: order.customerEmail,
        recipientName: order.shippingAddress.name,
        customerName: order.shippingAddress.name,
        orderTotal: order.total.toFixed(2),
        currency: order.paymentDetails.currency,
        items: order.items.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price.toFixed(2),
          image: item.image,
        })),
        shippingAddress: {
          name: order.shippingAddress.name,
          line1: order.shippingAddress.line1,
          line2: order.shippingAddress.line2,
          city: order.shippingAddress.city,
          state: order.shippingAddress.state,
          postalCode: order.shippingAddress.postal_code,
          country: order.shippingAddress.country,
        },
      };

      const result = await emailService.sendOrderConfirmation(emailData);
      
      if (result.success) {
        logInfo('Order confirmation email sent', { orderId: order.id, orderNumber: order.orderNumber });
      } else {
        logError(`Failed to send order confirmation email: ${result.error}`, undefined, { orderId: order.id });
      }
    } catch (error) {
      logError('Error sending order confirmation email', error as Error, { orderId: order.id });
    }
  }

  /**
   * Send order shipped email when order status changes to shipped
   */
  static async sendOrderShipped(order: Order): Promise<void> {
    try {
      const emailData: OrderEmailData = {
        orderId: order.id,
        orderNumber: order.orderNumber,
        recipientEmail: order.customerEmail,
        recipientName: order.shippingAddress.name,
        customerName: order.shippingAddress.name,
        orderTotal: order.total.toFixed(2),
        currency: order.paymentDetails.currency,
        items: order.items.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price.toFixed(2),
          image: item.image,
        })),
        trackingNumber: order.trackingNumber,
        estimatedDelivery: order.deliveredAt,
      };

      const result = await emailService.sendOrderShipped(emailData);
      
      if (result.success) {
        logInfo('Order shipped email sent', { orderId: order.id, trackingNumber: order.trackingNumber });
      } else {
        logError(`Failed to send order shipped email: ${result.error}`, undefined, { orderId: order.id });
      }
    } catch (error) {
      logError('Error sending order shipped email', error as Error, { orderId: order.id });
    }
  }

  /**
   * Send order delivered email when order status changes to delivered
   */
  static async sendOrderDelivered(order: Order): Promise<void> {
    try {
      const emailData: OrderEmailData = {
        orderId: order.id,
        orderNumber: order.orderNumber,
        recipientEmail: order.customerEmail,
        recipientName: order.shippingAddress.name,
        customerName: order.shippingAddress.name,
        orderTotal: order.total.toFixed(2),
        currency: order.paymentDetails.currency,
        items: order.items.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price.toFixed(2),
          image: item.image,
        })),
        trackingNumber: order.trackingNumber,
      };

      const result = await emailService.sendOrderDelivered(emailData);
      
      if (result.success) {
        logInfo('Order delivered email sent', { orderId: order.id });
      } else {
        logError(`Failed to send order delivered email: ${result.error}`, undefined, { orderId: order.id });
      }
    } catch (error) {
      logError('Error sending order delivered email', error as Error, { orderId: order.id });
    }
  }

  /**
   * Send order cancelled email when order is cancelled
   */
  static async sendOrderCancelled(order: Order): Promise<void> {
    try {
      const emailData: OrderEmailData = {
        orderId: order.id,
        orderNumber: order.orderNumber,
        recipientEmail: order.customerEmail,
        recipientName: order.shippingAddress.name,
        customerName: order.shippingAddress.name,
        orderTotal: order.total.toFixed(2),
        currency: order.paymentDetails.currency,
        items: order.items.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price.toFixed(2),
          image: item.image,
        })),
      };

      const result = await emailService.sendOrderCancelled(emailData);
      
      if (result.success) {
        logInfo('Order cancelled email sent', { orderId: order.id });
      } else {
        logError(`Failed to send order cancelled email: ${result.error}`, undefined, { orderId: order.id });
      }
    } catch (error) {
      logError('Error sending order cancelled email', error as Error, { orderId: order.id });
    }
  }

  /**
   * Send payment success email
   */
  static async sendPaymentSuccess(order: Order): Promise<void> {
    try {
      const emailData: PaymentEmailData = {
        orderId: order.id,
        recipientEmail: order.customerEmail,
        recipientName: order.shippingAddress.name,
        amount: order.paymentDetails.amount.toFixed(2),
        currency: order.paymentDetails.currency,
        paymentMethod: order.paymentDetails.method,
        transactionId: order.paymentDetails.transactionId,
      };

      const result = await emailService.sendPaymentSuccess(emailData);
      
      if (result.success) {
        logInfo('Payment success email sent', { 
          orderId: order.id, 
          transactionId: order.paymentDetails.transactionId 
        });
      } else {
        logError(`Failed to send payment success email: ${result.error}`, undefined, { orderId: order.id });
      }
    } catch (error) {
      logError('Error sending payment success email', error as Error, { orderId: order.id });
    }
  }

  /**
   * Send payment failed email
   */
  static async sendPaymentFailed(order: Order, failureReason?: string): Promise<void> {
    try {
      const emailData: PaymentEmailData = {
        orderId: order.id,
        recipientEmail: order.customerEmail,
        recipientName: order.shippingAddress.name,
        amount: order.paymentDetails.amount.toFixed(2),
        currency: order.paymentDetails.currency,
        paymentMethod: order.paymentDetails.method,
        transactionId: order.paymentDetails.transactionId,
        failureReason: failureReason,
      };

      const result = await emailService.sendPaymentFailed(emailData);
      
      if (result.success) {
        logInfo('Payment failed email sent', { orderId: order.id, reason: failureReason });
      } else {
        logError(`Failed to send payment failed email: ${result.error}`, undefined, { orderId: order.id });
      }
    } catch (error) {
      logError('Error sending payment failed email', error as Error, { orderId: order.id });
    }
  }

  /**
   * Handle order status change and send appropriate emails
   */
  static async handleOrderStatusChange(
    order: Order, 
    oldStatus: OrderStatus, 
    newStatus: OrderStatus
  ): Promise<void> {
    // Only send emails on specific status transitions
    if (oldStatus === newStatus) return;

    try {
      switch (newStatus) {
        case 'confirmed':
          // Send order confirmation when moving from pending to confirmed
          if (oldStatus === 'pending') {
            await this.sendOrderConfirmation(order);
          }
          break;

        case 'shipped':
          // Send shipped notification when order ships
          if (['confirmed', 'processing'].includes(oldStatus)) {
            await this.sendOrderShipped(order);
          }
          break;

        case 'delivered':
          // Send delivered notification when order is delivered
          if (oldStatus === 'shipped') {
            await this.sendOrderDelivered(order);
          }
          break;

        case 'cancelled':
          // Send cancellation notification
          if (!['delivered', 'refunded'].includes(oldStatus)) {
            await this.sendOrderCancelled(order);
          }
          break;
      }

      // Handle payment status changes
      if (order.paymentDetails.status === 'completed' && oldStatus === 'pending') {
        await this.sendPaymentSuccess(order);
      } else if (order.paymentDetails.status === 'failed') {
        await this.sendPaymentFailed(order);
      }

    } catch (error) {
      logError('Error handling order status change emails', error as Error, {
        orderId: order.id,
        oldStatus,
        newStatus
      });
    }
  }
}

// Utility functions for easy integration
export const sendOrderEmail = (order: Order) => OrderEmailService.sendOrderConfirmation(order);
export const sendShippedEmail = (order: Order) => OrderEmailService.sendOrderShipped(order);
export const sendDeliveredEmail = (order: Order) => OrderEmailService.sendOrderDelivered(order);
export const sendCancelledEmail = (order: Order) => OrderEmailService.sendOrderCancelled(order);
export const sendPaymentSuccessEmail = (order: Order) => OrderEmailService.sendPaymentSuccess(order);
export const sendPaymentFailedEmail = (order: Order, reason?: string) => 
  OrderEmailService.sendPaymentFailed(order, reason);

// Hook for order status changes
export const onOrderStatusChange = (order: Order, oldStatus: OrderStatus, newStatus: OrderStatus) =>
  OrderEmailService.handleOrderStatusChange(order, oldStatus, newStatus);