'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useCartStoreHydrated } from '@/stores/cartStore';
import { PaymentService } from '@/lib/payments';
import { OrderService } from '@/lib/orders';
import type { PaymentData } from '@/lib/payments';
import type { Order, OrderItem } from '@/lib/orders';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShoppingBag, CreditCard, Package } from 'lucide-react';
import Link from 'next/link';
import StripeCheckout from '@/components/payments/StripeCheckout';
import PayPalCheckout from '@/components/payments/PayPalCheckout';

type PaymentMethod = 'stripe' | 'paypal';

export default function CheckoutPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const { items, getTotalPrice, clearCart } = useCartStoreHydrated();
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('stripe');
  const [loading, setLoading] = useState(false);
  const [shippingAddress, setShippingAddress] = useState({
    name: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'US',
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth');
    }
  }, [authLoading, isAuthenticated, router]);

  // Redirect if cart is empty
  useEffect(() => {
    if (items.length === 0) {
      router.push('/products');
    }
  }, [items, router]);

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShippingAddress(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const calculateTotals = () => {
    const subtotal = getTotalPrice();
    const { tax, shipping, total } = PaymentService.calculateTotal(subtotal);
    return { subtotal, tax, shipping, total };
  };

  const preparePaymentData = (): PaymentData => {
    const { total } = calculateTotals();
    
    return {
      items: items.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      })),
      totalAmount: total,
      currency: 'USD',
      customerEmail: user?.email || '',
      shippingAddress: {
        ...shippingAddress,
        name: shippingAddress.name || user?.name || '',
      },
    };
  };

  const handlePaymentSuccess = async (paymentDetails: {
    method: 'stripe' | 'paypal';
    transactionId: string;
    status: 'completed';
  }) => {
    try {
      // Create order
      const { total } = calculateTotals();
      
      const orderItems: OrderItem[] = items.map(item => ({
        id: item.id,
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
        sku: item.id,
      }));

      const orderData = {
        userId: user!.userId,
        customerEmail: user!.email,
        items: orderItems,
        shippingAddress: {
          ...shippingAddress,
          name: shippingAddress.name || user!.name || '',
        },
        paymentDetails: {
          ...paymentDetails,
          amount: total,
          currency: 'USD',
          paidAt: new Date().toISOString(),
        },
        subtotal: calculateTotals().subtotal,
        tax: calculateTotals().tax,
        shipping: calculateTotals().shipping,
        total,
        status: 'confirmed' as const,
      };

      const createdOrder = await OrderService.createOrder(orderData);
      
      // Store order number for success page
      localStorage.setItem('lastOrderNumber', createdOrder.orderNumber);
      
      // Clear cart and redirect
      clearCart();
      router.push(`/checkout/success?orderNumber=${createdOrder.orderNumber}`);
    } catch (error) {
      console.error('Failed to create order:', error);
      // Still redirect to success but with error handling
      clearCart();
      router.push('/checkout/success');
    }
  };

  const handlePaymentError = (error: string) => {
    console.error('Payment error:', error);
    // Handle error (show toast, etc.)
  };

  if (authLoading || !isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return null; // Will redirect
  }

  const { subtotal, tax, shipping, total } = calculateTotals();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center px-4">
          <Link className="mr-6 flex items-center space-x-2" href="/">
            <ShoppingBag className="h-6 w-6" />
            <span className="font-bold text-xl">iwishBag</span>
          </Link>
          <nav className="flex items-center space-x-6 text-sm font-medium">
            <Link href="/products">Products</Link>
            <Link href="/account">Account</Link>
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Checkout</h1>
          <p className="text-muted-foreground">Complete your purchase securely</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Summary */}
          <div className="lg:col-span-1 order-2 lg:order-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Package className="h-5 w-5 mr-2" />
                  Order Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Items */}
                <div className="space-y-3">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center space-x-3">
                      <img 
                        src={item.image} 
                        alt={item.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-sm">{item.name}</p>
                        <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-medium text-sm">
                        {PaymentService.formatAmount(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>{PaymentService.formatAmount(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax</span>
                    <span>{PaymentService.formatAmount(tax)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Shipping</span>
                    <span>{PaymentService.formatAmount(shipping)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg border-t pt-2">
                    <span>Total</span>
                    <span>{PaymentService.formatAmount(total)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment Form */}
          <div className="lg:col-span-2 order-1 lg:order-2 space-y-8">
            {/* Shipping Address */}
            <Card>
              <CardHeader>
                <CardTitle>Shipping Address</CardTitle>
                <CardDescription>Where should we send your order?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">


                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium mb-1">
                      Full Name *
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={shippingAddress.name}
                      onChange={handleAddressChange}
                      placeholder={user.name || 'Enter your full name'}
                    />
                  </div>
                  <div>
                    <label htmlFor="country" className="block text-sm font-medium mb-1">
                      Country *
                    </label>
                    <select
                      id="country"
                      name="country"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={shippingAddress.country}
                      onChange={(e) => setShippingAddress(prev => ({ ...prev, country: e.target.value }))}
                    >
                      <option value="US">United States</option>
                      <option value="CA">Canada</option>
                      <option value="UK">United Kingdom</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label htmlFor="line1" className="block text-sm font-medium mb-1">
                    Address Line 1 *
                  </label>
                  <input
                    id="line1"
                    name="line1"
                    type="text"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={shippingAddress.line1}
                    onChange={handleAddressChange}
                    placeholder="Street address"
                  />
                </div>

                <div>
                  <label htmlFor="line2" className="block text-sm font-medium mb-1">
                    Address Line 2
                  </label>
                  <input
                    id="line2"
                    name="line2"
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={shippingAddress.line2}
                    onChange={handleAddressChange}
                    placeholder="Apartment, suite, etc."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="city" className="block text-sm font-medium mb-1">
                      City *
                    </label>
                    <input
                      id="city"
                      name="city"
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={shippingAddress.city}
                      onChange={handleAddressChange}
                      placeholder="City"
                    />
                  </div>
                  <div>
                    <label htmlFor="state" className="block text-sm font-medium mb-1">
                      State *
                    </label>
                    <input
                      id="state"
                      name="state"
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={shippingAddress.state}
                      onChange={handleAddressChange}
                      placeholder="State"
                    />
                  </div>
                  <div>
                    <label htmlFor="postal_code" className="block text-sm font-medium mb-1">
                      Postal Code *
                    </label>
                    <input
                      id="postal_code"
                      name="postal_code"
                      type="text"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={shippingAddress.postal_code}
                      onChange={handleAddressChange}
                      placeholder="ZIP/Postal Code"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payment Method Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="h-5 w-5 mr-2" />
                  Payment Method
                </CardTitle>
                <CardDescription>Choose your preferred payment method</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Payment Method Tabs */}
                  <div className="flex space-x-1 bg-muted p-1 rounded-lg">
                    <button
                      className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                        selectedPaymentMethod === 'stripe'
                          ? 'bg-white text-primary shadow-sm'
                          : 'text-muted-foreground hover:text-primary'
                      }`}
                      onClick={() => setSelectedPaymentMethod('stripe')}
                    >
                      Credit Card (Stripe)
                    </button>
                    <button
                      className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                        selectedPaymentMethod === 'paypal'
                          ? 'bg-white text-primary shadow-sm'
                          : 'text-muted-foreground hover:text-primary'
                      }`}
                      onClick={() => setSelectedPaymentMethod('paypal')}
                    >
                      PayPal
                    </button>
                  </div>

                  {/* Payment Forms */}
                  {selectedPaymentMethod === 'stripe' && (
                    <StripeCheckout
                      paymentData={preparePaymentData()}
                      onSuccess={handlePaymentSuccess}
                      onError={handlePaymentError}
                      disabled={!shippingAddress.name || !shippingAddress.line1 || !shippingAddress.city}
                    />
                  )}

                  {selectedPaymentMethod === 'paypal' && (
                    <PayPalCheckout
                      paymentData={preparePaymentData()}
                      onSuccess={handlePaymentSuccess}
                      onError={handlePaymentError}
                      disabled={!shippingAddress.name || !shippingAddress.line1 || !shippingAddress.city}
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}