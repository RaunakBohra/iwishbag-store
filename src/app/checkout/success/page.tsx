'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ShoppingBag, CheckCircle, Package, Truck, Mail } from "lucide-react";
import Link from "next/link";

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState<string>('');

  useEffect(() => {
    // Get order number from URL params or localStorage
    const urlOrderNumber = searchParams.get('orderNumber');
    const storedOrderNumber = localStorage.getItem('lastOrderNumber');
    
    if (urlOrderNumber) {
      setOrderNumber(urlOrderNumber);
    } else if (storedOrderNumber) {
      setOrderNumber(storedOrderNumber);
      // Clear stored order number after use
      localStorage.removeItem('lastOrderNumber');
    } else {
      // Fallback order number
      setOrderNumber(`IWB-${Date.now().toString().slice(-6)}`);
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center">
          <div className="mr-4 hidden md:flex">
            <Link className="mr-6 flex items-center space-x-2" href="/">
              <ShoppingBag className="h-6 w-6" />
              <span className="font-bold text-xl">iwishBag</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <div className="max-w-2xl mx-auto text-center">
          {/* Success Icon */}
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>

          {/* Success Message */}
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Order Confirmed!
          </h1>
          
          <p className="text-lg text-muted-foreground mb-8">
            Thank you for your purchase! Your order has been successfully placed.
          </p>

          {/* Order Details */}
          <Card className="mb-8">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="text-left">
                  <h3 className="font-semibold mb-2">Order Number</h3>
                  <p className="text-muted-foreground">{orderNumber}</p>
                </div>
                <div className="text-left">
                  <h3 className="font-semibold mb-2">Order Date</h3>
                  <p className="text-muted-foreground">
                    {new Date().toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* What's Next */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-6">What happens next?</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Mail className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold mb-2">Order Confirmation</h3>
                <p className="text-sm text-muted-foreground">
                  We&apos;ll send you a confirmation email with your order details
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Package className="w-6 h-6 text-yellow-600" />
                </div>
                <h3 className="font-semibold mb-2">Order Processing</h3>
                <p className="text-sm text-muted-foreground">
                  We&apos;ll prepare your items for shipment within 1-2 business days
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Truck className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="font-semibold mb-2">Shipped</h3>
                <p className="text-sm text-muted-foreground">
                  You&apos;ll receive tracking information once your order ships
                </p>
              </div>
            </div>
          </div>

          {/* Estimated Delivery */}
          <Card className="mb-8 bg-gray-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-center space-x-2">
                <Truck className="w-5 h-5 text-gray-600" />
                <span className="font-medium">
                  Estimated Delivery: {
                    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric'
                    })
                  } - {
                    new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric'
                    })
                  }
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-4">
            <Link href="/products" className="block">
              <Button size="lg" className="w-full md:w-auto">
                Continue Shopping
              </Button>
            </Link>
            
            <div className="text-sm text-muted-foreground">
              Need help? <Link href="/contact" className="text-primary hover:underline">Contact our support team</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    }>
      <CheckoutSuccessContent />
    </Suspense>
  );
}