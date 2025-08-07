/**
 * Advanced Search Service with security, performance optimization, and analytics
 * Following CLAUDE.md guidelines for search functionality
 */

import type { Product } from '@/services/aws-database';

export interface SearchFilters {
  query?: string;
  categories?: string[];
  priceMin?: number;
  priceMax?: number;
  sortBy?: string;
  page?: number;
  limit?: number;
  featured?: boolean;
  inStock?: boolean;
}

export interface SearchResult {
  products: Product[];
  totalCount: number;
  page: number;
  totalPages: number;
  filters: SearchFilters;
  suggestions?: string[];
  analytics?: SearchAnalytics;
}

export interface SearchAnalytics {
  searchTime: number;
  indexesUsed: string[];
  filterBreakdown: {
    byCategory: Record<string, number>;
    byPriceRange: Record<string, number>;
  };
}

export interface SearchSuggestion {
  text: string;
  count: number;
  category?: string;
}

export class SearchService {
  private static cache = new Map<string, { result: SearchResult; timestamp: number }>();
  private static readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes (as per CLAUDE.md)
  private static readonly MAX_QUERY_LENGTH = 100; // Security limit
  private static readonly MAX_RESULTS_PER_PAGE = 50;

  /**
   * Security: Input validation and sanitization
   */
  private static sanitizeQuery(query: string): string {
    return query
      .replace(/[<>'"]/g, '') // Remove potential XSS characters
      .replace(/[;-]/g, '') // Remove SQL injection patterns
      .trim()
      .slice(0, this.MAX_QUERY_LENGTH);
  }

  /**
   * Generate cache key for search parameters
   */
  private static getCacheKey(filters: SearchFilters): string {
    return JSON.stringify({
      ...filters,
      query: filters.query?.toLowerCase(),
    });
  }

  /**
   * Check if cached result is still valid
   */
  private static getCachedResult(cacheKey: string): SearchResult | null {
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.result;
    }
    if (cached) {
      this.cache.delete(cacheKey); // Clean expired cache
    }
    return null;
  }

  /**
   * Cache search result
   */
  private static setCachedResult(cacheKey: string, result: SearchResult): void {
    // Implement cache size limit to prevent memory issues
    if (this.cache.size > 100) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }
    
    this.cache.set(cacheKey, {
      result,
      timestamp: Date.now(),
    });
  }

  /**
   * Advanced text search with relevance scoring
   */
  private static calculateRelevanceScore(product: Product, query: string): number {
    if (!query) return 0;

    const searchQuery = query.toLowerCase();
    let score = 0;

    // Name match (highest priority)
    if (product.name.toLowerCase().includes(searchQuery)) {
      score += product.name.toLowerCase().startsWith(searchQuery) ? 100 : 75;
    }

    // SKU match (high priority for exact searches)
    if (product.sku.toLowerCase().includes(searchQuery)) {
      score += 90;
    }

    // Short description match
    if (product.shortDescription.toLowerCase().includes(searchQuery)) {
      score += 50;
    }

    // Full description match
    if (product.description.toLowerCase().includes(searchQuery)) {
      score += 25;
    }

    // Category match (through product.categoryId)
    // This would typically be done via category lookup
    
    // Featured products get slight boost
    if (product.isFeatured) {
      score += 10;
    }

    // In-stock products get slight boost
    if (product.quantity > 0) {
      score += 5;
    }

    return score;
  }

  /**
   * Apply advanced filters with performance optimization
   */
  private static applyFilters(products: Product[], filters: SearchFilters): Product[] {
    const startTime = Date.now();
    
    let filtered = products.filter(product => {
      // Active products only
      if (!product.isActive) return false;

      // Stock filter
      if (filters.inStock && product.quantity <= 0) return false;

      // Category filter
      if (filters.categories && filters.categories.length > 0) {
        if (!filters.categories.includes(product.categoryId)) return false;
      }

      // Price range filter
      if (filters.priceMin !== undefined && product.price < filters.priceMin) return false;
      if (filters.priceMax !== undefined && product.price > filters.priceMax) return false;

      // Featured filter
      if (filters.featured !== undefined && product.isFeatured !== filters.featured) return false;

      return true;
    });

    // Text search with relevance scoring
    if (filters.query) {
      const sanitizedQuery = this.sanitizeQuery(filters.query);
      filtered = filtered
        .map(product => ({
          product,
          score: this.calculateRelevanceScore(product, sanitizedQuery),
        }))
        .filter(({ score }) => score > 0)
        .sort((a, b) => b.score - a.score)
        .map(({ product }) => product);
    }

    console.log(`Filter applied in ${Date.now() - startTime}ms`);
    return filtered;
  }

  /**
   * Apply sorting with multiple criteria
   */
  private static applySorting(products: Product[], sortBy: string): Product[] {
    const sortedProducts = [...products];

    switch (sortBy) {
      case 'price-low':
        return sortedProducts.sort((a, b) => a.price - b.price);
      
      case 'price-high':
        return sortedProducts.sort((a, b) => b.price - a.price);
      
      case 'name':
        return sortedProducts.sort((a, b) => a.name.localeCompare(b.name));
      
      case 'featured':
        return sortedProducts.sort((a, b) => {
          if (a.isFeatured !== b.isFeatured) {
            return b.isFeatured ? 1 : -1;
          }
          return a.name.localeCompare(b.name);
        });
      
      case 'newest':
        return sortedProducts.sort((a, b) => a.id.localeCompare(b.id));
      
      case 'popularity':
        // Mock popularity by quantity sold (in real app, would be actual sales data)
        return sortedProducts.sort((a, b) => (b.quantity || 0) - (a.quantity || 0));
      
      case 'relevance':
      default:
        return sortedProducts; // Already sorted by relevance in applyFilters
    }
  }

  /**
   * Generate search suggestions based on query
   */
  private static generateSuggestions(products: Product[], query: string): string[] {
    if (!query || query.length < 2) return [];

    const suggestions = new Set<string>();
    const searchQuery = query.toLowerCase();

    products.forEach(product => {
      // Product name suggestions
      if (product.name.toLowerCase().includes(searchQuery)) {
        suggestions.add(product.name);
      }

      // Category suggestions (would typically come from category service)
      // This is simplified - in production, you'd have a category lookup
    });

    return Array.from(suggestions).slice(0, 5);
  }

  /**
   * Generate search analytics
   */
  private static generateAnalytics(
    products: Product[], 
    filters: SearchFilters, 
    searchTime: number
  ): SearchAnalytics {
    const filterBreakdown = {
      byCategory: {} as Record<string, number>,
      byPriceRange: {} as Record<string, number>,
    };

    products.forEach(product => {
      // Category breakdown
      filterBreakdown.byCategory[product.categoryId] = 
        (filterBreakdown.byCategory[product.categoryId] || 0) + 1;

      // Price range breakdown
      const priceRange = this.getPriceRange(product.price);
      filterBreakdown.byPriceRange[priceRange] = 
        (filterBreakdown.byPriceRange[priceRange] || 0) + 1;
    });

    return {
      searchTime,
      indexesUsed: ['products_search_idx', 'products_category_idx', 'products_price_idx'], // Mock
      filterBreakdown,
    };
  }

  /**
   * Helper method to categorize price ranges
   */
  private static getPriceRange(price: number): string {
    if (price < 25) return 'under-25';
    if (price < 50) return '25-50';
    if (price < 100) return '50-100';
    if (price < 200) return '100-200';
    return 'over-200';
  }

  /**
   * Main search method with caching and analytics
   */
  static async search(
    allProducts: Product[], 
    filters: SearchFilters = {}
  ): Promise<SearchResult> {
    const startTime = Date.now();
    const cacheKey = this.getCacheKey(filters);

    // Check cache first
    const cachedResult = this.getCachedResult(cacheKey);
    if (cachedResult) {
      console.log(`Search served from cache in ${Date.now() - startTime}ms`);
      return cachedResult;
    }

    // Set defaults
    const searchFilters: Required<SearchFilters> = {
      query: filters.query || '',
      categories: filters.categories || [],
      priceMin: filters.priceMin || 0,
      priceMax: filters.priceMax || Infinity,
      sortBy: filters.sortBy || 'relevance',
      page: filters.page || 1,
      limit: Math.min(filters.limit || 20, this.MAX_RESULTS_PER_PAGE),
      featured: filters.featured ?? false,
      inStock: filters.inStock ?? false,
    };

    try {
      // Apply filters
      let filteredProducts = this.applyFilters(allProducts, searchFilters);

      // Apply sorting
      filteredProducts = this.applySorting(filteredProducts, searchFilters.sortBy);

      // Calculate pagination
      const totalCount = filteredProducts.length;
      const totalPages = Math.ceil(totalCount / searchFilters.limit);
      const startIndex = (searchFilters.page - 1) * searchFilters.limit;
      const paginatedProducts = filteredProducts.slice(
        startIndex,
        startIndex + searchFilters.limit
      );

      // Generate suggestions
      const suggestions = this.generateSuggestions(allProducts, searchFilters.query);

      // Calculate search time and analytics
      const searchTime = Date.now() - startTime;
      const analytics = this.generateAnalytics(paginatedProducts, searchFilters, searchTime);

      const result: SearchResult = {
        products: paginatedProducts,
        totalCount,
        page: searchFilters.page,
        totalPages,
        filters: searchFilters,
        suggestions,
        analytics,
      };

      // Cache the result
      this.setCachedResult(cacheKey, result);

      console.log(`Search completed in ${searchTime}ms`);
      return result;

    } catch (error) {
      console.error('Search error:', error);
      
      // Return empty result on error
      return {
        products: [],
        totalCount: 0,
        page: 1,
        totalPages: 0,
        filters: searchFilters,
        suggestions: [],
        analytics: {
          searchTime: Date.now() - startTime,
          indexesUsed: [],
          filterBreakdown: { byCategory: {}, byPriceRange: {} },
        },
      };
    }
  }

  /**
   * Clear search cache (useful for testing and memory management)
   */
  static clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  static getCacheStats(): { size: number; maxAge: number } {
    let maxAge = 0;
    const now = Date.now();
    
    this.cache.forEach((value) => {
      const age = now - value.timestamp;
      if (age > maxAge) maxAge = age;
    });

    return {
      size: this.cache.size,
      maxAge,
    };
  }
}