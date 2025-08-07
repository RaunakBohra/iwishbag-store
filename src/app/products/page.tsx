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
import { ProductGridSkeleton, CategoryFilterSkeleton, EmptyState, ErrorState } from "@/components/ui/LoadingStates";
import { getErrorMessage } from "@/lib/api-client";

export default function ProductsPage() {
  const { addItem } = useCartStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Use React Query hooks for data fetching with caching
  const { 
    data: productsResponse, 
    isLoading: productsLoading, 
    error: productsError,
    refetch: refetchProducts 
  } = useProducts({
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
    search: searchTerm || undefined,
  });

  const { 
    data: categoriesResponse, 
    isLoading: categoriesLoading,
    error: categoriesError,
    refetch: refetchCategories
  } = useCategories();

  const products = productsResponse?.products || [];
  const categories = categoriesResponse?.categories || [];
  const loading = productsLoading || categoriesLoading;
  const hasError = productsError || categoriesError;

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
            {categoriesLoading ? (
              <CategoryFilterSkeleton />
            ) : categoriesError ? (
              <div className="text-center py-4">
                <p className="text-sm text-red-600 mb-2">Failed to load categories</p>
                <Button variant="outline" size="sm" onClick={() => refetchCategories()}>
                  Retry
                </Button>
              </div>
            ) : (
              <CategoryFilter
                categories={categories}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
              />
            )}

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

        {/* Error State */}
        {productsError && (
          <ErrorState
            title="Failed to load products"
            description={getErrorMessage(productsError)}
            retry={() => refetchProducts()}
            showDetails={process.env.NODE_ENV === 'development'}
            error={productsError as Error}
          />
        )}

        {/* Loading State */}
        {!productsError && productsLoading && (
          <ProductGridSkeleton count={8} />
        )}

        {/* No Products State */}
        {!productsError && !productsLoading && products.length === 0 && (
          <EmptyState
            title="No products found"
            description={
              searchTerm || selectedCategory !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Products will appear here once the database is set up'
            }
            action={
              (searchTerm || selectedCategory !== 'all') ? (
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('all');
                  }}
                >
                  Clear Filters
                </Button>
              ) : undefined
            }
          />
        )}

        {/* Products Grid */}
        {!productsError && !productsLoading && products.length > 0 && (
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