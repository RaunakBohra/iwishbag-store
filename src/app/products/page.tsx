'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ShoppingBag, Star, Filter, Search, Grid, List, Loader2 } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
// Use types from AWS database service but fetch via API
import { type Product, type Category } from "@/services/aws-database";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function ProductsPage() {
  const { addItem, getTotalItems, toggleCart } = useCartStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Load products and categories
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // Load categories
        const categoriesResponse = await fetch('/api/categories');
        const categoriesData = await categoriesResponse.json();
        if (categoriesData.success) {
          setCategories(categoriesData.categories);
        }

        // Load products based on filters
        const params = new URLSearchParams();
        if (selectedCategory && selectedCategory !== 'all') {
          params.append('category', selectedCategory);
        }
        if (searchTerm) {
          params.append('search', searchTerm);
        }
        
        const productsResponse = await fetch(`/api/products?${params.toString()}`);
        const productsData = await productsResponse.json();
        if (productsData.success) {
          setProducts(productsData.products);
        }
      } catch (error) {
        console.error('Failed to load data:', error);
        // Fallback to empty arrays if database fails
        setProducts([]);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [selectedCategory, searchTerm]);

  const handleAddToCart = async (product: Product) => {
    try {
      await addItem(product);
    } catch (error) {
      console.error('Failed to add to cart:', error);
    }
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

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
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="search"
                  placeholder="Search products..."
                  className="w-full pl-10 pr-4 py-2 border rounded-lg bg-background"
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
            </div>
            <nav className="flex items-center space-x-2">
              <Button variant="ghost" size="sm">Categories</Button>
              <Button variant="ghost" size="sm">Deals</Button>
              <Button variant="outline" size="sm" onClick={toggleCart}>
                <ShoppingBag className="h-4 w-4 mr-2" />
                Cart ({getTotalItems()})
              </Button>
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Page Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-2">All Products</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">Discover our complete collection of premium products</p>
        </div>

        {/* Filters and Search */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-center lg:justify-between">
            {/* Search - Mobile */}
            <div className="relative flex-1 max-w-md lg:hidden w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="search"
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 border rounded-lg bg-background"
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>

            {/* Category Filter */}
            <div className="flex gap-2 overflow-x-auto pb-2 justify-center flex-wrap">
              <Button
                variant={selectedCategory === 'all' ? "default" : "outline"}
                size="sm"
                className="whitespace-nowrap"
                onClick={() => setSelectedCategory('all')}
              >
                All
              </Button>
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.slug ? "default" : "outline"}
                  size="sm"
                  className="whitespace-nowrap"
                  onClick={() => setSelectedCategory(category.slug)}
                >
                  {category.name}
                </Button>
              ))}
            </div>

            {/* View Toggle */}
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
              <div className="border rounded-lg p-1 flex">
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <Grid className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mr-2" />
            <span>Loading products...</span>
          </div>
        )}

        {/* No Products State */}
        {!loading && products.length === 0 && (
          <div className="text-center py-12">
            <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No products found</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || selectedCategory !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Products will appear here once the database is set up'
              }
            </p>
            {(searchTerm || selectedCategory !== 'all') && (
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('all');
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
        )}

        {/* Products Grid */}
        {!loading && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
            {products.map((product) => (
              <Card key={product.id} className="cursor-pointer hover:shadow-lg transition-shadow group">
                <CardContent className="p-0">
                  <Link href={`/products/${product.id}/`}>
                    <div className="aspect-square relative mb-4">
                      {product.images && product.images[0] ? (
                        <img 
                          src={product.images[0]} 
                          alt={product.name}
                          className="w-full h-full object-cover rounded-t-lg"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-100 dark:bg-gray-800 rounded-t-lg flex items-center justify-center">
                          <ShoppingBag className="h-16 w-16 text-gray-400" />
                        </div>
                      )}
                      {product.comparePrice && product.comparePrice > product.price && (
                        <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 text-xs rounded">
                          Save ${(product.comparePrice - product.price).toFixed(2)}
                        </div>
                      )}
                      {product.quantity <= 0 && (
                        <div className="absolute inset-0 bg-black/50 rounded-t-lg flex items-center justify-center">
                          <span className="text-white font-medium">Out of Stock</span>
                        </div>
                      )}
                    </div>
                  </Link>
                  <div className="p-4">
                    <div className="mb-2">
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                        {categories.find(cat => cat.id === product.categoryId)?.name || 'Unknown'}
                      </span>
                    </div>
                    <Link href={`/products/${product.id}/`}>
                      <h3 className="font-semibold mb-2 line-clamp-2 group-hover:text-primary cursor-pointer">
                        {product.name}
                      </h3>
                    </Link>
                    <div className="flex items-center mb-3">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm text-muted-foreground ml-1">
                        4.8 (124 reviews)
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-lg">${product.price}</span>
                        {product.comparePrice && product.comparePrice > product.price && (
                          <span className="text-sm text-muted-foreground line-through">
                            ${product.comparePrice}
                          </span>
                        )}
                      </div>
                      <Button 
                        size="sm" 
                        disabled={product.quantity <= 0}
                        onClick={() => handleAddToCart(product)}
                      >
                        {product.quantity > 0 ? "Add to Cart" : "Out of Stock"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Load More */}
        {!loading && products.length > 0 && (
          <div className="text-center">
            <Button variant="outline" size="lg">
              Load More Products
            </Button>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t py-12 bg-gray-50 dark:bg-gray-900/50 mt-16">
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