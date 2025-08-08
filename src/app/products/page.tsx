'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { 
  Search, 
  Filter, 
  Star, 
  ShoppingBag, 
  SlidersHorizontal,
  X,
  ArrowUpDown,
  Grid3X3,
  List,
  ChevronDown,
  Loader2
} from "lucide-react";
import { useCartStoreHydrated } from "@/stores/cartStore";
import type { Product } from "@/services/aws-database";
import Link from "next/link";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";

// Mock product data - In production, this would come from API
const allProducts: Product[] = [
  {
    id: "1", name: "Premium Wireless Headphones", price: 199.99, comparePrice: 249.99, quantity: 50,
    description: "Experience exceptional sound quality with our premium wireless headphones featuring active noise cancellation, premium drivers, and 30-hour battery life. Perfect for music lovers, professionals, and travelers who demand the best audio experience.",
    shortDescription: "Premium wireless headphones with active noise cancellation", slug: "premium-wireless-headphones",
    sku: "PWH-001", categoryId: "electronics", images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'],
    isFeatured: true, isActive: true, trackQuantity: true
  },
  {
    id: "2", name: "Smart Fitness Watch", price: 299.99, comparePrice: 399.99, quantity: 25,
    description: "Track your health and fitness goals with our advanced smartwatch featuring heart rate monitoring, GPS tracking, sleep analysis, and over 100 workout modes. Water-resistant design perfect for all activities.",
    shortDescription: "Advanced smartwatch with health tracking", slug: "smart-fitness-watch",
    sku: "SFW-001", categoryId: "wearables", images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'],
    isFeatured: true, isActive: true, trackQuantity: true
  },
  {
    id: "3", name: "Eco-Friendly Water Bottle", price: 24.99, comparePrice: 34.99, quantity: 100,
    description: "Sustainable stainless steel water bottle with double-wall insulation keeps drinks cold for 24 hours or hot for 12 hours. BPA-free and environmentally conscious design.",
    shortDescription: "Sustainable steel water bottle", slug: "eco-friendly-water-bottle",
    sku: "EWB-001", categoryId: "lifestyle", images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500'],
    isFeatured: false, isActive: true, trackQuantity: true
  },
  {
    id: "4", name: "Leather Laptop Bag", price: 89.99, comparePrice: 119.99, quantity: 20,
    description: "Premium genuine leather laptop bag with padded compartments and multiple pockets for organization. Fits laptops up to 15 inches. Professional design for business and travel.",
    shortDescription: "Premium leather laptop bag", slug: "leather-laptop-bag",
    sku: "LLB-001", categoryId: "accessories", images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500'],
    isFeatured: true, isActive: true, trackQuantity: true
  },
  {
    id: "5", name: "Wireless Mouse", price: 49.99, comparePrice: 69.99, quantity: 75,
    description: "Ergonomic wireless mouse with precision optical tracking, programmable buttons, and long-lasting battery. Compatible with all operating systems.",
    shortDescription: "Ergonomic wireless mouse", slug: "wireless-mouse",
    sku: "WM-001", categoryId: "electronics", images: ['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500'],
    isFeatured: false, isActive: true, trackQuantity: true
  },
  {
    id: "6", name: "Organic Cotton T-Shirt", price: 19.99, comparePrice: 29.99, quantity: 200,
    description: "Comfortable 100% organic cotton t-shirt available in multiple colors. Soft, breathable, and sustainably sourced. Perfect for everyday wear.",
    shortDescription: "Organic cotton t-shirt", slug: "cotton-t-shirt",
    sku: "CTS-001", categoryId: "clothing", images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500'],
    isFeatured: false, isActive: true, trackQuantity: true
  },
  {
    id: "7", name: "Bluetooth Speaker", price: 79.99, comparePrice: 99.99, quantity: 40,
    description: "Portable Bluetooth speaker with 360-degree sound, waterproof design, and 20-hour battery life. Perfect for outdoor adventures and home entertainment.",
    shortDescription: "Portable Bluetooth speaker", slug: "bluetooth-speaker",
    sku: "BS-001", categoryId: "electronics", images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500'],
    isFeatured: true, isActive: true, trackQuantity: true
  },
  {
    id: "8", name: "Yoga Mat", price: 34.99, comparePrice: 49.99, quantity: 60,
    description: "Non-slip yoga mat made from eco-friendly materials. Extra thick for comfort and stability. Includes carrying strap for easy transport.",
    shortDescription: "Eco-friendly yoga mat", slug: "yoga-mat",
    sku: "YM-001", categoryId: "fitness", images: ['https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=500'],
    isFeatured: false, isActive: true, trackQuantity: true
  }
];

const categories = [
  { id: "all", name: "All Products", count: allProducts.length },
  { id: "electronics", name: "Electronics", count: allProducts.filter(p => p.categoryId === "electronics").length },
  { id: "wearables", name: "Wearables", count: allProducts.filter(p => p.categoryId === "wearables").length },
  { id: "lifestyle", name: "Lifestyle", count: allProducts.filter(p => p.categoryId === "lifestyle").length },
  { id: "accessories", name: "Accessories", count: allProducts.filter(p => p.categoryId === "accessories").length },
  { id: "clothing", name: "Clothing", count: allProducts.filter(p => p.categoryId === "clothing").length },
  { id: "fitness", name: "Fitness", count: allProducts.filter(p => p.categoryId === "fitness").length }
];

const priceRanges = [
  { id: "under-25", name: "Under $25", min: 0, max: 25 },
  { id: "25-50", name: "$25 - $50", min: 25, max: 50 },
  { id: "50-100", name: "$50 - $100", min: 50, max: 100 },
  { id: "100-200", name: "$100 - $200", min: 100, max: 200 },
  { id: "over-200", name: "Over $200", min: 200, max: Infinity }
];

const sortOptions = [
  { id: "relevance", name: "Relevance" },
  { id: "price-low", name: "Price: Low to High" },
  { id: "price-high", name: "Price: High to Low" },
  { id: "name", name: "Name: A to Z" },
  { id: "featured", name: "Featured First" },
  { id: "newest", name: "Newest First" }
];

export default function ProductsPage() {
  const { addItem } = useCartStoreHydrated();
  
  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>('');
  const [sortBy, setSortBy] = useState('relevance');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Advanced search with debouncing
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery);
  
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearchQuery(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Security: Input validation and sanitization
  const sanitizeInput = useCallback((input: string): string => {
    return input.replace(/[<>]/g, '').trim().slice(0, 100);
  }, []);

  // Advanced filtering and sorting logic
  const filteredAndSortedProducts = useMemo(() => {
    let filtered = allProducts.filter(product => {
      // Text search with improved relevance
      if (debouncedSearchQuery.trim()) {
        const query = sanitizeInput(debouncedSearchQuery.toLowerCase());
        const searchableText = `${product.name} ${product.description} ${product.shortDescription} ${product.sku} ${categories.find(c => c.id === product.categoryId)?.name || ''}`.toLowerCase();
        
        // Weighted search: name matches have higher priority
        const nameMatch = product.name.toLowerCase().includes(query);
        const descriptionMatch = product.description.toLowerCase().includes(query);
        const categoryMatch = categories.find(c => c.id === product.categoryId)?.name.toLowerCase().includes(query);
        
        if (!nameMatch && !descriptionMatch && !categoryMatch) return false;
      }

      // Category filter
      if (selectedCategories.length > 0) {
        if (!selectedCategories.includes(product.categoryId)) return false;
      }

      // Price range filter
      if (selectedPriceRange) {
        const range = priceRanges.find(r => r.id === selectedPriceRange);
        if (range) {
          if (product.price < range.min || product.price > range.max) return false;
        }
      }

      // Custom price range
      const minPriceNum = minPrice ? parseFloat(minPrice) : 0;
      const maxPriceNum = maxPrice ? parseFloat(maxPrice) : Infinity;
      if (product.price < minPriceNum || product.price > maxPriceNum) return false;

      return true;
    });

    // Advanced sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'name':
          return a.name.localeCompare(b.name);
        case 'featured':
          if (a.isFeatured !== b.isFeatured) {
            return b.isFeatured ? 1 : -1;
          }
          return a.name.localeCompare(b.name);
        case 'newest':
          return a.id.localeCompare(b.id); // Mock newest by ID
        case 'relevance':
        default:
          // For relevance, prioritize exact matches and featured products
          if (debouncedSearchQuery.trim()) {
            const query = debouncedSearchQuery.toLowerCase();
            const aNameMatch = a.name.toLowerCase().includes(query);
            const bNameMatch = b.name.toLowerCase().includes(query);
            
            if (aNameMatch !== bNameMatch) {
              return bNameMatch ? 1 : -1;
            }
            
            if (a.isFeatured !== b.isFeatured) {
              return b.isFeatured ? 1 : -1;
            }
          }
          return a.name.localeCompare(b.name);
      }
    });

    return filtered;
  }, [debouncedSearchQuery, selectedCategories, selectedPriceRange, sortBy, minPrice, maxPrice, sanitizeInput]);

  // Helper functions
  const clearAllFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategories([]);
    setSelectedPriceRange('');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('relevance');
  }, []);

  const toggleCategory = useCallback((categoryId: string) => {
    setSelectedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  }, []);

  const removeFilter = useCallback((type: string, value?: string) => {
    switch (type) {
      case 'search':
        setSearchQuery('');
        break;
      case 'category':
        if (value) {
          setSelectedCategories(prev => prev.filter(id => id !== value));
        }
        break;
      case 'price':
        setSelectedPriceRange('');
        break;
      case 'custom-price':
        setMinPrice('');
        setMaxPrice('');
        break;
    }
  }, []);

  const handleAddToCart = useCallback(async (product: Product) => {
    try {
      setIsLoading(true);
      await addItem(product);
    } catch (error) {
      console.error('Failed to add to cart:', error);
    } finally {
      setIsLoading(false);
    }
  }, [addItem]);

  // Extract filter content into reusable component
  const renderFilterContent = () => (
    <>
      {/* Search */}
      <div className="space-y-3">
        <Label className="text-base font-semibold">Search Products</Label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="space-y-3">
        <Label className="text-base font-semibold">Categories</Label>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {categories.slice(1).map((category) => (
            <label key={category.id} className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 p-2 rounded">
              <input
                type="checkbox"
                checked={selectedCategories.includes(category.id)}
                onChange={() => toggleCategory(category.id)}
                className="rounded border-gray-300"
              />
              <span className="text-sm flex-1">
                {category.name} ({category.count})
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Ranges */}
      <div className="space-y-3">
        <Label className="text-base font-semibold">Price Range</Label>
        <div className="space-y-2">
          {priceRanges.map((range) => (
            <label key={range.id} className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 p-2 rounded">
              <input
                type="radio"
                name="priceRange"
                checked={selectedPriceRange === range.id}
                onChange={() => setSelectedPriceRange(range.id)}
                className="border-gray-300"
              />
              <span className="text-sm">{range.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Custom Price Range */}
      <div className="space-y-3">
        <Label className="text-base font-semibold">Custom Price Range</Label>
        <div className="flex items-center space-x-2">
          <Input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="flex-1"
          />
          <span className="self-center text-gray-400">-</span>
          <Input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="flex-1"
          />
        </div>
      </div>

      {/* Clear Filters */}
      <Button 
        variant="outline" 
        onClick={() => {
          clearAllFilters();
          setShowFilters(false); // Close mobile filters after clearing
        }} 
        className="w-full"
      >
        Clear All Filters
      </Button>
    </>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Products</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Discover our complete collection of premium products
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Mobile Filter Overlay */}
          {showFilters && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div 
                className="absolute inset-0 bg-black/50" 
                onClick={() => setShowFilters(false)}
              />
              <div className="absolute left-0 top-0 h-full w-80 max-w-[90vw] bg-white dark:bg-gray-900 shadow-xl transform transition-transform">
                {/* Filter Header */}
                <div className="flex items-center justify-between p-4 border-b">
                  <h2 className="text-lg font-semibold">Filters</h2>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setShowFilters(false)}
                    className="p-2"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
                <div className="overflow-y-auto h-full pb-20">
                  <div className="space-y-6 p-6">
                    {/* Filter content will be here */}
                    {renderFilterContent()}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Desktop Sidebar Filters */}
          <div className="hidden lg:block lg:w-80">
            <div className="sticky top-4 space-y-6 bg-white dark:bg-gray-900 p-6 rounded-lg border">
              {renderFilterContent()}
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden"
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                </Button>
                <p className="text-sm text-gray-600">
                  {filteredAndSortedProducts.length} products found
                </p>
              </div>

              <div className="flex items-center gap-4">
                {/* View Mode Toggle */}
                <div className="flex border rounded-md">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    className="rounded-r-none"
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                    className="rounded-l-none"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>

                {/* Sort Dropdown */}
                <Select
                  value={sortBy}
                  onValueChange={setSortBy}
                  options={sortOptions.map(option => ({ 
                    value: option.id, 
                    label: option.name 
                  }))}
                >
                  <ArrowUpDown className="h-4 w-4 mr-2" />
                  Sort by
                </Select>
              </div>
            </div>

            {/* Active Filters */}
            {(searchQuery || selectedCategories.length > 0 || selectedPriceRange || minPrice || maxPrice) && (
              <div className="flex flex-wrap gap-2 mb-6">
                {searchQuery && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    Search: "{searchQuery}"
                    <X 
                      className="h-3 w-3 cursor-pointer" 
                      onClick={() => removeFilter('search')}
                    />
                  </Badge>
                )}
                {selectedCategories.map(categoryId => {
                  const category = categories.find(c => c.id === categoryId);
                  return category ? (
                    <Badge key={categoryId} variant="secondary" className="flex items-center gap-1">
                      {category.name}
                      <X 
                        className="h-3 w-3 cursor-pointer" 
                        onClick={() => removeFilter('category', categoryId)}
                      />
                    </Badge>
                  ) : null;
                })}
                {selectedPriceRange && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    {priceRanges.find(r => r.id === selectedPriceRange)?.name}
                    <X 
                      className="h-3 w-3 cursor-pointer" 
                      onClick={() => removeFilter('price')}
                    />
                  </Badge>
                )}
                {(minPrice || maxPrice) && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    ${minPrice || '0'} - ${maxPrice || '∞'}
                    <X 
                      className="h-3 w-3 cursor-pointer" 
                      onClick={() => removeFilter('custom-price')}
                    />
                  </Badge>
                )}
              </div>
            )}

            {/* Products Grid/List */}
            {isLoading ? (
              <div className="text-center py-12">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                <p>Loading products...</p>
              </div>
            ) : filteredAndSortedProducts.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No products found</h3>
                <p className="text-gray-600 mb-4">Try adjusting your search criteria</p>
                <Button onClick={clearAllFilters}>Clear All Filters</Button>
              </div>
            ) : (
              <div className={
                viewMode === 'grid' 
                  ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6"
                  : "space-y-4"
              }>
                {filteredAndSortedProducts.map((product) => (
                  <Card key={product.id} className="cursor-pointer hover:shadow-lg transition-shadow">
                    <CardContent className={viewMode === 'grid' ? "p-0" : "p-4"}>
                      {viewMode === 'grid' ? (
                        // Grid View
                        <>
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
                              {product.isFeatured && (
                                <div className="absolute top-2 right-2 bg-primary text-white px-2 py-1 text-xs rounded">
                                  Featured
                                </div>
                              )}
                            </div>
                          </Link>
                          <div className="p-4">
                            <Link href={`/products/${product.id}`}>
                              <h3 className="font-semibold mb-2 line-clamp-2 hover:text-primary cursor-pointer">
                                {product.name}
                              </h3>
                            </Link>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
                              {product.shortDescription}
                            </p>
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
                                onClick={() => handleAddToCart(product)}
                                disabled={isLoading}
                              >
                                Add to Cart
                              </Button>
                            </div>
                          </div>
                        </>
                      ) : (
                        // List View
                        <div className="flex gap-4">
                          <Link href={`/products/${product.id}`}>
                            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded flex items-center justify-center flex-shrink-0">
                              <ShoppingBag className="h-8 w-8 text-gray-400" />
                            </div>
                          </Link>
                          <div className="flex-1">
                            <div className="flex justify-between items-start mb-2">
                              <Link href={`/products/${product.id}`}>
                                <h3 className="font-semibold hover:text-primary cursor-pointer">
                                  {product.name}
                                </h3>
                              </Link>
                              <div className="flex items-center space-x-2">
                                <span className="font-bold text-lg">${product.price}</span>
                                {product.comparePrice && product.comparePrice > product.price && (
                                  <span className="text-sm text-gray-500 line-through">
                                    ${product.comparePrice}
                                  </span>
                                )}
                              </div>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
                              {product.shortDescription}
                            </p>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                <span className="text-sm text-gray-600 dark:text-gray-400 ml-1">
                                  4.8 (124 reviews)
                                </span>
                              </div>
                              <Button 
                                size="sm" 
                                onClick={() => handleAddToCart(product)}
                                disabled={isLoading}
                              >
                                Add to Cart
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Pagination or Load More */}
            {filteredAndSortedProducts.length > 0 && (
              <div className="text-center mt-8">
                <Button variant="outline" size="lg" disabled={isLoading}>
                  Load More Products
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}