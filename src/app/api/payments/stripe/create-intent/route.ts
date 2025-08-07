import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import type { PaymentData } from '@/lib/payments';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia',
});

export async function POST(request: NextRequest) {
  try {
    const paymentData: PaymentData = await request.json();

    // Validate required fields
    if (!paymentData.totalAmount || !paymentData.customerEmail) {
      return NextResponse.json(
        { error: 'Missing required payment data' },
        { status: 400 }
      );
    }

    // Convert to cents for Stripe
    const amountInCents = Math.round(paymentData.totalAmount * 100);

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: paymentData.currency.toLowerCase(),
      customer_email: paymentData.customerEmail,
      metadata: {
        order_items: JSON.stringify(paymentData.items.map(item => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
        }))),
      },
      shipping: paymentData.shippingAddress ? {
        name: paymentData.shippingAddress.name,
        address: {
          line1: paymentData.shippingAddress.line1,
          line2: paymentData.shippingAddress.line2,
          city: paymentData.shippingAddress.city,
          state: paymentData.shippingAddress.state,
          postal_code: paymentData.shippingAddress.postal_code,
          country: paymentData.shippingAddress.country,
        },
      } : undefined,
    });

    return NextResponse.json({
      id: paymentIntent.id,
      clientSecret: paymentIntent.client_secret,
      amount: paymentIntent.amount / 100, // Convert back to dollars
      currency: paymentIntent.currency.toUpperCase(),
      status: paymentIntent.status,
    });
  } catch (error) {
    console.error('Stripe payment intent error:', error);
    
    if (error instanceof Stripe.errors.StripeError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}