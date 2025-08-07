'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ShoppingBag, Star, Filter, Search, Grid, List, Loader2 } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
// Use types from AWS database service but fetch via API
import { type Product, type Category } from "@/services/aws-database";
import Link from "next/link";
import { useState } from "react";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import { useProducts } from "@/hooks/useProducts";
import { useCategories } from "@/hooks/useCategories";
import ProductsGrid from "@/components/products/ProductsGrid";
import CategoryFilter from "@/components/products/CategoryFilter";
import SearchBar from "@/components/products/SearchBar";

export default function ProductsPage() {
  const { addItem } = useCartStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Use React Query hooks for data fetching with caching
  const { data: productsResponse, isLoading: productsLoading, error: productsError } = useProducts({
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
    search: searchTerm || undefined,
  });

  const { data: categoriesResponse, isLoading: categoriesLoading } = useCategories();

  const products = productsResponse?.products || [];
  const categories = categoriesResponse?.categories || [];
  const loading = productsLoading || categoriesLoading;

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
      <Header />

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Page Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-2">All Products</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">Discover our complete collection of premium products</p>
        </div>

        {/* Filters and Search */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-center lg:justify-between">
            {/* Search - All Devices */}
            <SearchBar
              searchTerm={searchTerm}
              onSearchChange={handleSearch}
              className="flex-1 max-w-md w-full"
            />

            {/* Category Filter */}
            <CategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
            />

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
          <ProductsGrid
            products={products}
            categories={categories}
            onAddToCart={handleAddToCart}
          />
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

      <Footer className="mt-16" />
    </div>
  );
}