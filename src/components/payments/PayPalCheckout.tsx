'use client';

import { useState } from 'react';
import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js';
import { PaymentService } from '@/lib/payments';
import type { PaymentData } from '@/lib/payments';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

interface PayPalCheckoutProps {
  paymentData: PaymentData;
  onSuccess: (paymentDetails: {
    method: 'stripe' | 'paypal';
    transactionId: string;
    status: 'completed';
  }) => void;
  onError: (error: string) => void;
  disabled?: boolean;
}

export default function PayPalCheckout({ paymentData, onSuccess, onError, disabled }: PayPalCheckoutProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initialOptions = {
    'client-id': process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID!,
    currency: paymentData.currency,
    intent: 'capture' as const,
    'disable-funding': 'credit,card',
    'enable-funding': 'paylater',
  };

  const createOrder = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const order = await PaymentService.createPayPalOrder(paymentData);
      
      if (!order || !order.id) {
        throw new Error('Failed to create PayPal order');
      }
      
      return order.id;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create order';
      setError(errorMessage);
      onError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const onApprove = async (data: { orderID: string }) => {
    setIsLoading(true);
    
    try {
      const result = await PaymentService.capturePayPalPayment(data.orderID);
      
      if (result.success) {
        onSuccess({
          method: 'paypal',
          transactionId: data.orderID,
          status: 'completed',
        });
      } else {
        throw new Error(result.error || 'Payment capture failed');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Payment failed';
      setError(errorMessage);
      onError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const onErrorHandler = (err: Error) => {
    console.error('PayPal error:', err);
    const errorMessage = err?.message || 'PayPal payment failed';
    setError(errorMessage);
    onError(errorMessage);
  };

  const onCancel = () => {
    setError('Payment was cancelled');
    onError('Payment was cancelled');
  };

  if (disabled) {
    return (
      <div className="space-y-4">
        <Button disabled className="w-full" size="lg">
          Complete Address Information Required
        </Button>
        <p className="text-xs text-center text-gray-500">
          Please fill in all required address fields to continue with PayPal
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md border border-red-200">
          {error}
        </div>
      )}

      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          <span>Processing PayPal payment...</span>
        </div>
      )}

      <PayPalScriptProvider options={initialOptions}>
        <div className={isLoading ? 'opacity-50 pointer-events-none' : ''}>
          <PayPalButtons
            style={{
              layout: 'vertical',
              color: 'blue',
              shape: 'rect',
              label: 'paypal',
            }}
            createOrder={createOrder}
            onApprove={onApprove}
            onError={onErrorHandler}
            onCancel={onCancel}
            disabled={disabled || isLoading}
          />
        </div>
      </PayPalScriptProvider>

      <p className="text-xs text-center text-gray-500">
        Pay securely with your PayPal account or credit card
      </p>
    </div>
  );
}