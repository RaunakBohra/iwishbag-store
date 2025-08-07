'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingBag, Truck, Shield, Headphones, Star, ArrowRight } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import type { Product } from "@/services/aws-database";
import Link from "next/link";

const featuredProducts: Product[] = [
  {
    id: "1",
    name: "Premium Wireless Headphones",
    price: 199.99,
    comparePrice: 249.99,
    quantity: 50,
    description: "Experience exceptional sound quality with our premium wireless headphones.",
    shortDescription: "Premium wireless headphones with active noise cancellation",
    slug: "premium-wireless-headphones",
    sku: "PWH-001",
    categoryId: "electronics",
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'],
    isFeatured: true,
    isActive: true,
    trackQuantity: true
  },
  {
    id: "2",
    name: "Smart Fitness Watch",
    price: 299.99,
    comparePrice: 399.99,
    quantity: 25,
    description: "Track your health and fitness goals with our advanced smartwatch.",
    shortDescription: "Advanced smartwatch with health tracking",
    slug: "smart-fitness-watch",
    sku: "SFW-001",
    categoryId: "wearables",
    images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'],
    isFeatured: true,
    isActive: true,
    trackQuantity: true
  },
  {
    id: "3",
    name: "Eco-Friendly Water Bottle",
    price: 24.99,
    comparePrice: 34.99,
    quantity: 100,
    description: "Sustainable stainless steel water bottle with double-wall insulation.",
    shortDescription: "Sustainable steel water bottle",
    slug: "eco-friendly-water-bottle",
    sku: "EWB-001",
    categoryId: "lifestyle",
    images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500'],
    isFeatured: false,
    isActive: true,
    trackQuantity: true
  },
  {
    id: "4",
    name: "Leather Laptop Bag",
    price: 89.99,
    comparePrice: 119.99,
    quantity: 20,
    description: "Premium genuine leather laptop bag with padded compartments and multiple pockets.",
    shortDescription: "Premium leather laptop bag",
    slug: "leather-laptop-bag",
    sku: "LLB-001",
    categoryId: "accessories",
    images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500'],
    isFeatured: true,
    isActive: true,
    trackQuantity: true
  }
];

const categories = [
  { name: "Electronics", count: "250+ products" },
  { name: "Fashion", count: "180+ products" },
  { name: "Home & Garden", count: "120+ products" },
  { name: "Sports & Fitness", count: "95+ products" }
];

export default function Home() {
  const { addItem, getTotalItems, toggleCart } = useCartStore();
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
            <div className="w-full flex-1 md:w-auto md:flex-none">
              <Button variant="outline" className="relative h-9 w-full justify-start text-sm text-muted-foreground sm:pr-12 md:w-40 lg:w-64">
                Search products...
              </Button>
            </div>
            <nav className="flex items-center space-x-2">
              <Link href="/products">
                <Button variant="ghost" size="sm">Products</Button>
              </Link>
              <Button variant="ghost" size="sm">Deals</Button>
              <Link href="/admin">
                <Button variant="ghost" size="sm">Admin</Button>
              </Link>
              <Button variant="outline" size="sm" onClick={toggleCart}>
                <ShoppingBag className="h-4 w-4 mr-2" />
                Cart ({getTotalItems()})
              </Button>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex flex-col items-center text-center space-y-8">
            <div className="space-y-6 max-w-4xl mx-auto">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl">
                Discover Amazing
                <span className="text-primary block">Products</span>
              </h1>
              <p className="mx-auto max-w-[600px] text-gray-500 md:text-xl dark:text-gray-400 leading-relaxed">
                Shop from our curated collection of premium products with fast delivery and excellent customer service.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <Link href="/products">
                <Button size="lg" className="h-12 px-8 w-full sm:w-auto">
                  Shop Now
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/products">
                <Button variant="outline" size="lg" className="h-12 px-8 w-full sm:w-auto">
                  Browse Categories
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900/50">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center md:flex-row md:items-center md:text-left space-y-4 md:space-y-0 md:space-x-4">
              <Truck className="h-10 w-10 text-primary flex-shrink-0" />
              <div>
                <h3 className="font-semibold">Free Shipping</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">On orders over $50</p>
              </div>
            </div>
            <div className="flex flex-col items-center text-center md:flex-row md:items-center md:text-left space-y-4 md:space-y-0 md:space-x-4">
              <Shield className="h-10 w-10 text-primary flex-shrink-0" />
              <div>
                <h3 className="font-semibold">Secure Payment</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">100% protected transactions</p>
              </div>
            </div>
            <div className="flex flex-col items-center text-center md:flex-row md:items-center md:text-left space-y-4 md:space-y-0 md:space-x-4">
              <Headphones className="h-10 w-10 text-primary flex-shrink-0" />
              <div>
                <h3 className="font-semibold">24/7 Support</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Always here to help</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Shop by Category</h2>
            <p className="text-gray-600 dark:text-gray-400">Explore our wide range of product categories</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((category, index) => (
              <Card key={index} className="cursor-pointer hover:shadow-lg transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <ShoppingBag className="h-10 w-10 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{category.name}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{category.count}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900/50">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Featured Products</h2>
            <p className="text-gray-600 dark:text-gray-400">Discover our hand-picked selection of premium products</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <Card key={product.id} className="cursor-pointer hover:shadow-lg transition-shadow">
                <CardContent className="p-0">
                  <Link href={`/products/${product.id}`}>
                    <div className="aspect-square relative mb-4">
                      <div className="w-full h-full bg-gray-100 dark:bg-gray-800 rounded-t-lg flex items-center justify-center">
                        <ShoppingBag className="h-16 w-16 text-gray-400" />
                      </div>
                      {product.comparePrice && product.comparePrice > product.price && (
                        <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 text-xs rounded">
                          Sale
                        </div>
                      )}
                    </div>
                  </Link>
                  <div className="p-4">
                    <Link href={`/products/${product.id}`}>
                      <h3 className="font-semibold mb-2 line-clamp-2 hover:text-primary cursor-pointer">{product.name}</h3>
                    </Link>
                    <div className="flex items-center mb-2">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm text-gray-600 dark:text-gray-400 ml-1">
                        4.8 (124 reviews)
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-lg">${product.price}</span>
                        {product.comparePrice && product.comparePrice > product.price && (
                          <span className="text-sm text-gray-500 line-through">
                            ${product.comparePrice}
                          </span>
                        )}
                      </div>
                      <Button 
                        size="sm" 
                        onClick={() => addItem(product)}
                      >
                        Add to Cart
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <Card className="max-w-2xl mx-auto text-center">
            <CardHeader>
              <CardTitle>Stay Updated</CardTitle>
              <CardDescription>
                Subscribe to our newsletter for exclusive deals and new product announcements
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-3 py-2 border rounded-md"
                />
                <Button>Subscribe</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 bg-gray-50 dark:bg-gray-900/50">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li><Link href="/about">About Us</Link></li>
                <li><Link href="/contact">Contact</Link></li>
                <li><Link href="/careers">Careers</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li><Link href="/help">Help Center</Link></li>
                <li><Link href="/shipping">Shipping Info</Link></li>
                <li><Link href="/returns">Returns</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li><Link href="/privacy">Privacy Policy</Link></li>
                <li><Link href="/terms">Terms of Service</Link></li>
              </ul>
            </div>
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <ShoppingBag className="h-6 w-6" />
                <span className="font-bold">iwishBag</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Your trusted e-commerce destination for premium products.
              </p>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-sm text-gray-600 dark:text-gray-400">
            <p>&copy; 2025 iwishBag. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
