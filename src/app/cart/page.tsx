'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  ShoppingBag, 
  Plus, 
  Minus, 
  Trash2, 
  ArrowLeft, 
  Heart, 
  Clock, 
  Tag, 
  Loader2,
  CheckCircle,
  X,
  Eye,
  ShoppingCart
} from "lucide-react";
import { useCartStoreHydrated } from "@/stores/cartStore";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CartPage() {
  const { 
    items, 
    updateQuantity, 
    removeItem, 
    clearCart, 
    getTotalItems,
    getCartSummary,
    saveForLater,
    moveToCart,
    savedForLater,
    recentlyViewed,
    applyPromoCode,
    removePromoCode,
    appliedPromoCode,
    isLoading
  } = useCartStoreHydrated();
  const router = useRouter();
  const [promoCode, setPromoCode] = useState('');
  const [promoError, setPromoError] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);

  const cartSummary = getCartSummary();

  if (items.length === 0) {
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
            <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
              <nav className="flex items-center space-x-2">
                <Link href="/products">
                  <Button variant="ghost" size="sm">Products</Button>
                </Link>
                <Button variant="ghost" size="sm">Deals</Button>
                <Link href="/admin">
                  <Button variant="ghost" size="sm">Admin</Button>
                </Link>
                <Button variant="outline" size="sm">
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  Cart ({getTotalItems()})
                </Button>
              </nav>
            </div>
          </div>
        </header>

        {/* Empty Cart */}
        <div className="container mx-auto px-4 py-16 max-w-4xl">
          <div className="max-w-md mx-auto text-center">
            <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-6" />
            <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
            <p className="text-muted-foreground mb-8">
              Looks like you haven&apos;t added anything to your cart yet.
            </p>
            <Link href="/products">
              <Button size="lg">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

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
          <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
            <nav className="flex items-center space-x-2">
              <Link href="/products">
                <Button variant="ghost" size="sm">Products</Button>
              </Link>
              <Button variant="ghost" size="sm">Deals</Button>
              <Link href="/admin">
                <Button variant="ghost" size="sm">Admin</Button>
              </Link>
              <Button variant="outline" size="sm">
                <ShoppingBag className="h-4 w-4 mr-2" />
                Cart ({getTotalItems()})
              </Button>
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-8">
          <Link href="/" className="hover:text-primary">Home</Link>
          <span>/</span>
          <span>Shopping Cart</span>
        </div>

        {/* Back Button */}
        <div className="mb-6">
          <Button variant="ghost" onClick={() => router.back()} className="p-0">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Continue Shopping
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold">Shopping Cart</h1>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={clearCart}
                className="text-red-600 hover:text-red-700"
              >
                Clear Cart
              </Button>
            </div>

            <div className="space-y-4">
              {items.map((item) => (
                <Card key={item.id}>
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                      {/* Product Image */}
                      <div className="h-20 w-20 sm:h-20 sm:w-20 flex-shrink-0 rounded-md bg-gray-100 flex items-center justify-center">
                        {item.image ? (
                          <img 
                            src={item.image} 
                            alt={item.name} 
                            className="h-full w-full object-cover rounded-md" 
                          />
                        ) : (
                          <ShoppingBag className="h-10 w-10 text-gray-400" />
                        )}
                      </div>
                      
                      {/* Product Info */}
                      <div className="flex-1 min-w-0 w-full sm:w-auto">
                        <Link href={`/products/${item.id}/`}>
                          <h3 className="font-semibold text-lg hover:text-primary cursor-pointer">
                            {item.name}
                          </h3>
                        </Link>
                        <p className="text-sm text-muted-foreground mt-1">
                          {item.category}
                        </p>
                        <div className="flex items-center mt-2 space-x-2">
                          <span className="font-semibold text-lg">${item.price}</span>
                          {item.originalPrice && item.originalPrice > item.price && (
                            <span className="text-sm text-muted-foreground line-through">
                              ${item.originalPrice}
                            </span>
                          )}
                          {item.originalPrice && item.originalPrice > item.price && (
                            <Badge variant="secondary" className="text-xs">
                              Save ${(item.originalPrice - item.price).toFixed(2)}
                            </Badge>
                          )}
                        </div>
                        {item.variant && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {Object.entries(item.variant).map(([key, value]) => 
                              value && (
                                <Badge key={key} variant="outline" className="text-xs">
                                  {key}: {value}
                                </Badge>
                              )
                            )}
                          </div>
                        )}
                        {!item.inStock && (
                          <Badge variant="destructive" className="text-xs mt-1">
                            Out of Stock
                          </Badge>
                        )}
                      </div>

                      {/* Mobile Layout: Quantity & Price & Actions */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full sm:w-auto space-y-3 sm:space-y-0 sm:space-x-4">
                        
                        {/* Quantity Controls */}
                        <div className="flex items-center space-x-3">
                          <span className="text-sm font-medium sm:hidden">Qty:</span>
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-9 w-9 p-0 touch-manipulation"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              disabled={item.quantity <= 1 || !item.inStock}
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            
                            <span className="font-medium min-w-[3ch] text-center text-base">
                              {item.quantity}
                            </span>
                            
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-9 w-9 p-0 touch-manipulation"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              disabled={!item.inStock || (item.maxQuantity && item.quantity >= item.maxQuantity)}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                          {item.maxQuantity && item.quantity >= item.maxQuantity && (
                            <span className="text-xs text-yellow-600">Max reached</span>
                          )}
                        </div>

                        {/* Item Total */}
                        <div className="flex items-center justify-between sm:justify-end sm:flex-col sm:items-end">
                          <span className="text-sm text-gray-600 sm:hidden">Total:</span>
                          <p className="font-bold text-lg">
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-row sm:flex-col space-x-2 sm:space-x-0 sm:space-y-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-blue-600 hover:text-blue-700 text-xs px-3 py-2 flex-1 sm:flex-none touch-manipulation"
                            onClick={() => saveForLater(item.id)}
                          >
                            <Heart className="h-3 w-3 mr-1" />
                            <span className="hidden xs:inline">Save</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-700 p-2 touch-manipulation"
                            onClick={() => removeItem(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Saved for Later Section */}
            {savedForLater.length > 0 && (
              <Card className="mt-8">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Clock className="h-5 w-5" />
                    <span>Saved for Later ({savedForLater.length} items)</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {savedForLater.map((item) => (
                      <div key={item.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                        {/* Product Image */}
                        <div className="h-16 w-16 flex-shrink-0 rounded-md bg-gray-100 flex items-center justify-center">
                          {item.image ? (
                            <img 
                              src={item.image} 
                              alt={item.name} 
                              className="h-full w-full object-cover rounded-md" 
                            />
                          ) : (
                            <ShoppingBag className="h-8 w-8 text-gray-400" />
                          )}
                        </div>
                        
                        {/* Product Info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-base">{item.name}</h3>
                          <p className="text-sm text-muted-foreground">{item.category}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="font-semibold">${item.price}</span>
                            {item.originalPrice && item.originalPrice > item.price && (
                              <span className="text-sm text-muted-foreground line-through">
                                ${item.originalPrice}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => moveToCart(item.id)}
                            className="text-blue-600 hover:text-blue-700"
                          >
                            <ShoppingCart className="h-4 w-4 mr-2" />
                            Move to Cart
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              // Remove from saved for later (implement if needed)
                              console.log('Remove from saved for later:', item.id);
                            }}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="lg:sticky lg:top-24">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Subtotal ({cartSummary.totalItems} items)</span>
                    <span>${cartSummary.subtotal.toFixed(2)}</span>
                  </div>
                  
                  {cartSummary.discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>-${cartSummary.discount.toFixed(2)}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>
                      {cartSummary.shipping === 0 ? 'FREE' : `$${cartSummary.shipping.toFixed(2)}`}
                    </span>
                  </div>
                  
                  {cartSummary.shipping === 0 && cartSummary.subtotal >= 75 && (
                    <p className="text-sm text-green-600">
                      🎉 You get free shipping!
                    </p>
                  )}
                  
                  {cartSummary.shipping > 0 && (
                    <p className="text-sm text-muted-foreground">
                      Add ${(75 - cartSummary.subtotal).toFixed(2)} more for free shipping
                    </p>
                  )}
                  
                  <div className="flex justify-between">
                    <span>Tax</span>
                    <span>${cartSummary.tax.toFixed(2)}</span>
                  </div>
                  
                  {cartSummary.totalSavings > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Total Savings</span>
                      <span>${cartSummary.totalSavings.toFixed(2)}</span>
                    </div>
                  )}
                  
                  <div className="border-t pt-3">
                    <div className="flex justify-between text-lg font-semibold">
                      <span>Total</span>
                      <span>${cartSummary.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Promo Code Section */}
                <div className="space-y-3">
                  <div className="border-t pt-4">
                    <h4 className="font-medium mb-3">Have a promo code?</h4>
                    
                    {appliedPromoCode ? (
                      <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <Tag className="h-4 w-4 text-green-600" />
                          <span className="font-medium text-green-800">
                            {appliedPromoCode.code}
                          </span>
                          <Badge variant="secondary" className="text-green-700">
                            {appliedPromoCode.type === 'percentage' 
                              ? `${appliedPromoCode.discount}% off`
                              : `$${appliedPromoCode.discount} off`
                            }
                          </Badge>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={removePromoCode}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex space-x-2">
                        <Input
                          placeholder="Enter promo code"
                          value={promoCode}
                          onChange={(e) => {
                            setPromoCode(e.target.value.toUpperCase());
                            setPromoError('');
                          }}
                          className="flex-1"
                          disabled={promoLoading}
                        />
                        <Button 
                          variant="outline"
                          onClick={async () => {
                            if (!promoCode.trim()) return;
                            
                            setPromoLoading(true);
                            setPromoError('');
                            
                            const success = await applyPromoCode(promoCode);
                            if (success) {
                              setPromoCode('');
                            } else {
                              setPromoError('Invalid promo code or minimum purchase not met');
                            }
                            setPromoLoading(false);
                          }}
                          disabled={promoLoading || !promoCode.trim()}
                        >
                          {promoLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            'Apply'
                          )}
                        </Button>
                      </div>
                    )}
                    
                    {promoError && (
                      <p className="text-sm text-red-600 mt-2">{promoError}</p>
                    )}
                    
                    {!appliedPromoCode && (
                      <div className="text-xs text-muted-foreground mt-2">
                        <p>Try: SAVE10, WELCOME20, or FLAT15</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <Link href="/checkout" className="block">
                    <Button className="w-full" size="lg">
                      Proceed to Checkout
                    </Button>
                  </Link>
                  
                  <Link href="/products" className="block">
                    <Button variant="outline" className="w-full">
                      Continue Shopping
                    </Button>
                  </Link>
                </div>

                {/* Security Badge */}
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
                    <ShoppingBag className="h-4 w-4" />
                    <span>Secure checkout guaranteed</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recently Viewed Products Section */}
        {recentlyViewed.length > 0 && (
          <div className="mt-12">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Eye className="h-5 w-5" />
                  <span>Recently Viewed Products</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
                  {recentlyViewed.slice(0, 6).map((product) => (
                    <div key={product.id} className="group cursor-pointer">
                      <Link href={`/products/${product.id}`}>
                        <div className="aspect-square bg-gray-100 rounded-lg mb-2 flex items-center justify-center group-hover:bg-gray-200 transition-colors">
                          {product.images?.[0] ? (
                            <img 
                              src={product.images[0]} 
                              alt={product.name} 
                              className="w-full h-full object-cover rounded-lg" 
                            />
                          ) : (
                            <ShoppingBag className="h-8 w-8 text-gray-400" />
                          )}
                        </div>
                        <h4 className="font-medium text-sm line-clamp-2 group-hover:text-primary transition-colors">
                          {product.name}
                        </h4>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="font-semibold text-sm">${product.price}</span>
                          {product.comparePrice && product.comparePrice > product.price && (
                            <span className="text-xs text-muted-foreground line-through">
                              ${product.comparePrice}
                            </span>
                          )}
                        </div>
                        {product.isFeatured && (
                          <Badge variant="secondary" className="text-xs mt-1">
                            Featured
                          </Badge>
                        )}
                      </Link>
                    </div>
                  ))}
                </div>
                {recentlyViewed.length > 6 && (
                  <div className="mt-4 text-center">
                    <Link href="/products">
                      <Button variant="outline">
                        View All Products
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}