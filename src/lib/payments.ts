import { loadStripe } from '@stripe/stripe-js';

// Stripe configuration
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

export interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: string;
  clientSecret?: string;
}

export interface PaymentItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface PaymentData {
  items: PaymentItem[];
  totalAmount: number;
  currency: string;
  customerId?: string;
  customerEmail: string;
  shippingAddress?: {
    name: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
}

export class PaymentService {
  /**
   * Create Stripe payment intent
   */
  static async createStripePayment(paymentData: PaymentData): Promise<PaymentIntent | null> {
    try {
      const response = await fetch('/api/payments/stripe/create-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentData),
      });

      if (!response.ok) {
        throw new Error('Failed to create payment intent');
      }

      return await response.json();
    } catch (error) {
      console.error('Stripe payment creation error:', error);
      return null;
    }
  }

  /**
   * Confirm Stripe payment
   */
  static async confirmStripePayment(
    clientSecret: string,
    paymentMethodId: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const stripe = await stripePromise;
      if (!stripe) throw new Error('Stripe not loaded');

      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: paymentMethodId,
      });

      if (result.error) {
        return { success: false, error: result.error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Stripe payment confirmation error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Payment confirmation failed',
      };
    }
  }

  /**
   * Create PayPal order
   */
  static async createPayPalOrder(paymentData: PaymentData): Promise<{ id: string; status: string } | null> {
    try {
      const response = await fetch('/api/payments/paypal/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentData),
      });

      if (!response.ok) {
        throw new Error('Failed to create PayPal order');
      }

      return await response.json();
    } catch (error) {
      console.error('PayPal order creation error:', error);
      return null;
    }
  }

  /**
   * Capture PayPal payment
   */
  static async capturePayPalPayment(orderId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch('/api/payments/paypal/capture-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ orderId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to capture payment');
      }

      return { success: true };
    } catch (error) {
      console.error('PayPal payment capture error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Payment capture failed',
      };
    }
  }

  /**
   * Get Stripe instance
   */
  static async getStripe() {
    return await stripePromise;
  }

  /**
   * Format amount for display
   */
  static formatAmount(amount: number, currency = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount);
  }

  /**
   * Calculate total with tax and shipping
   */
  static calculateTotal(
    subtotal: number,
    taxRate = 0.08, // 8% default tax
    shippingCost = 10 // $10 default shipping
  ): {
    subtotal: number;
    tax: number;
    shipping: number;
    total: number;
  } {
    const tax = subtotal * taxRate;
    const total = subtotal + tax + shippingCost;

    return {
      subtotal,
      tax,
      shipping: shippingCost,
      total,
    };
  }
}