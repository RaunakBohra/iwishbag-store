'use client';

import { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { PaymentService } from '@/lib/payments';
import type { PaymentData } from '@/lib/payments';
import { Button } from '@/components/ui/button';
import { Loader2, CreditCard } from 'lucide-react';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

interface StripeCheckoutProps {
  paymentData: PaymentData;
  onSuccess: (paymentDetails: {
    method: 'stripe' | 'paypal';
    transactionId: string;
    status: 'completed';
  }) => void;
  onError: (error: string) => void;
  disabled?: boolean;
}

interface StripePaymentFormProps extends StripeCheckoutProps {
  // No additional props needed
}

function StripePaymentForm({ paymentData, onSuccess, onError, disabled }: StripePaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!stripe || !elements || disabled) {
      return;
    }

    setIsProcessing(true);

    try {
      // Create payment intent
      const paymentIntent = await PaymentService.createStripePayment(paymentData);
      
      if (!paymentIntent || !paymentIntent.clientSecret) {
        throw new Error('Failed to create payment intent');
      }

      // Get card element
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) {
        throw new Error('Card element not found');
      }

      // Create payment method
      const { error: paymentMethodError, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
        billing_details: {
          name: paymentData.shippingAddress?.name,
          email: paymentData.customerEmail,
          address: paymentData.shippingAddress ? {
            line1: paymentData.shippingAddress.line1,
            line2: paymentData.shippingAddress.line2,
            city: paymentData.shippingAddress.city,
            state: paymentData.shippingAddress.state,
            postal_code: paymentData.shippingAddress.postal_code,
            country: paymentData.shippingAddress.country,
          } : undefined,
        },
      });

      if (paymentMethodError) {
        throw new Error(paymentMethodError.message);
      }

      // Confirm payment
      const { error: confirmError, paymentIntent: confirmedPayment } = await stripe.confirmCardPayment(
        paymentIntent.clientSecret,
        {
          payment_method: paymentMethod.id,
        }
      );

      if (confirmError) {
        throw new Error(confirmError.message);
      }

      if (confirmedPayment.status === 'succeeded') {
        onSuccess({
          method: 'stripe',
          transactionId: confirmedPayment.id,
          status: 'completed',
        });
      } else {
        throw new Error('Payment was not successful');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Payment failed';
      setError(errorMessage);
      onError(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md border border-red-200">
          {error}
        </div>
      )}

      <div className="p-4 border border-gray-200 rounded-md">
        <CardElement
          options={{
            style: {
              base: {
                fontSize: '16px',
                color: '#424770',
                '::placeholder': {
                  color: '#aab7c4',
                },
              },
              invalid: {
                color: '#9e2146',
              },
            },
          }}
        />
      </div>

      <Button
        type="submit"
        className="w-full"
        size="lg"
        disabled={!stripe || isProcessing || disabled}
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Processing Payment...
          </>
        ) : (
          <>
            <CreditCard className="w-4 h-4 mr-2" />
            Pay {PaymentService.formatAmount(paymentData.totalAmount)}
          </>
        )}
      </Button>

      <p className="text-xs text-center text-gray-500">
        Your payment information is secure and encrypted
      </p>
    </form>
  );
}

export default function StripeCheckout(props: StripeCheckoutProps) {
  return (
    <Elements stripe={stripePromise}>
      <StripePaymentForm {...props} />
    </Elements>
  );
}