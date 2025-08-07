import { NextRequest, NextResponse } from 'next/server';
import type { PaymentData } from '@/lib/payments';

const PAYPAL_API_BASE = process.env.NODE_ENV === 'production' 
  ? 'https://api.paypal.com'
  : 'https://api.sandbox.paypal.com';

async function getPayPalAccessToken(): Promise<string> {
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID!;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET!;
  
  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  
  const response = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  if (!response.ok) {
    throw new Error('Failed to get PayPal access token');
  }

  const data = await response.json();
  return data.access_token;
}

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

    // Get PayPal access token
    const accessToken = await getPayPalAccessToken();

    // Create order payload
    const orderPayload = {
      intent: 'CAPTURE',
      purchase_units: [
        {
          amount: {
            currency_code: paymentData.currency.toUpperCase(),
            value: paymentData.totalAmount.toFixed(2),
            breakdown: {
              item_total: {
                currency_code: paymentData.currency.toUpperCase(),
                value: paymentData.items.reduce((total, item) => 
                  total + (item.price * item.quantity), 0
                ).toFixed(2),
              },
            },
          },
          items: paymentData.items.map(item => ({
            name: item.name,
            unit_amount: {
              currency_code: paymentData.currency.toUpperCase(),
              value: item.price.toFixed(2),
            },
            quantity: item.quantity.toString(),
          })),
          shipping: paymentData.shippingAddress ? {
            name: {
              full_name: paymentData.shippingAddress.name,
            },
            address: {
              address_line_1: paymentData.shippingAddress.line1,
              address_line_2: paymentData.shippingAddress.line2,
              admin_area_2: paymentData.shippingAddress.city,
              admin_area_1: paymentData.shippingAddress.state,
              postal_code: paymentData.shippingAddress.postal_code,
              country_code: paymentData.shippingAddress.country,
            },
          } : undefined,
        },
      ],
      payer: {
        email_address: paymentData.customerEmail,
      },
      application_context: {
        brand_name: 'iwishBag Store',
        landing_page: 'NO_PREFERENCE',
        shipping_preference: 'SET_PROVIDED_ADDRESS',
        user_action: 'PAY_NOW',
        return_url: `${process.env.NEXT_PUBLIC_APP_DOMAIN}/checkout/success`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_DOMAIN}/checkout/cancel`,
      },
    };

    // Create order
    const response = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(orderPayload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('PayPal order creation error:', errorData);
      throw new Error('Failed to create PayPal order');
    }

    const orderData = await response.json();

    return NextResponse.json({
      id: orderData.id,
      status: orderData.status,
    });
  } catch (error) {
    console.error('PayPal order creation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}