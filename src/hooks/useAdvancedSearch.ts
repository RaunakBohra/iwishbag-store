/**
 * React Hook for Advanced Search functionality
 * Provides debounced search, caching, and error handling
 */

import { useState, useCallback, useEffect, useMemo } from 'react';
import type { SearchFilters, SearchResult } from '@/lib/search-service';

interface UseAdvancedSearchOptions {
  debounceMs?: number;
  enableCache?: boolean;
  autoSearch?: boolean;
}

interface SearchState {
  isLoading: boolean;
  error: string | null;
  result: SearchResult | null;
  hasSearched: boolean;
}

const DEFAULT_RESULT: SearchResult = {
  products: [],
  totalCount: 0,
  page: 1,
  totalPages: 0,
  filters: {},
  suggestions: [],
  analytics: {
    searchTime: 0,
    indexesUsed: [],
    filterBreakdown: { byCategory: {}, byPriceRange: {} }
  }
};

export function useAdvancedSearch(
  initialFilters: SearchFilters = {},
  options: UseAdvancedSearchOptions = {}
) {
  const {
    debounceMs = 300,
    enableCache = true,
    autoSearch = true
  } = options;

  // Search state
  const [searchState, setSearchState] = useState<SearchState>({
    isLoading: false,
    error: null,
    result: null,
    hasSearched: false
  });

  // Current filters
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);
  
  // Debounced filters for API calls
  const [debouncedFilters, setDebouncedFilters] = useState<SearchFilters>(initialFilters);

  // Simple cache implementation
  const [cache] = useState(() => new Map<string, { result: SearchResult; timestamp: number }>());
  const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  // Generate cache key
  const getCacheKey = useCallback((searchFilters: SearchFilters): string => {
    return JSON.stringify(searchFilters);
  }, []);

  // Check cache
  const getCachedResult = useCallback((cacheKey: string): SearchResult | null => {
    if (!enableCache) return null;
    
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.result;
    }
    if (cached) {
      cache.delete(cacheKey); // Clean expired cache
    }
    return null;
  }, [cache, enableCache]);

  // Set cache
  const setCachedResult = useCallback((cacheKey: string, result: SearchResult): void => {
    if (!enableCache) return;
    
    // Limit cache size
    if (cache.size > 50) {
      const oldestKey = cache.keys().next().value;
      cache.delete(oldestKey);
    }
    
    cache.set(cacheKey, {
      result,
      timestamp: Date.now()
    });
  }, [cache, enableCache]);

  // Debounce filters
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilters(filters);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [filters, debounceMs]);

  // Perform search
  const performSearch = useCallback(async (searchFilters: SearchFilters) => {
    const cacheKey = getCacheKey(searchFilters);
    
    // Check cache first
    const cachedResult = getCachedResult(cacheKey);
    if (cachedResult) {
      setSearchState({
        isLoading: false,
        error: null,
        result: cachedResult,
        hasSearched: true
      });
      return;
    }

    setSearchState(prev => ({
      ...prev,
      isLoading: true,
      error: null
    }));

    try {
      // Build query string
      const params = new URLSearchParams();
      
      if (searchFilters.query) params.set('q', searchFilters.query);
      if (searchFilters.categories?.length) params.set('categories', searchFilters.categories.join(','));
      if (searchFilters.priceMin !== undefined) params.set('priceMin', searchFilters.priceMin.toString());
      if (searchFilters.priceMax !== undefined) params.set('priceMax', searchFilters.priceMax.toString());
      if (searchFilters.sortBy) params.set('sortBy', searchFilters.sortBy);
      if (searchFilters.page) params.set('page', searchFilters.page.toString());
      if (searchFilters.limit) params.set('limit', searchFilters.limit.toString());
      if (searchFilters.featured !== undefined) params.set('featured', searchFilters.featured.toString());
      if (searchFilters.inStock !== undefined) params.set('inStock', searchFilters.inStock.toString());

      const response = await fetch(`/api/search?${params.toString()}`);
      
      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('Too many requests. Please wait a moment and try again.');
        }
        
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || 'Search failed');
      }

      const result = data.data as SearchResult;
      
      // Cache the result
      setCachedResult(cacheKey, result);

      setSearchState({
        isLoading: false,
        error: null,
        result,
        hasSearched: true
      });

      // Log analytics for non-empty queries
      if (searchFilters.query) {
        try {
          await fetch('/api/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              query: searchFilters.query,
              resultsCount: result.totalCount,
              timestamp: Date.now()
            })
          });
        } catch (analyticsError) {
          // Don't fail the search for analytics errors
          console.warn('Analytics logging failed:', analyticsError);
        }
      }

    } catch (error) {
      console.error('Search error:', error);
      setSearchState({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Search failed',
        result: DEFAULT_RESULT,
        hasSearched: true
      });
    }
  }, [getCacheKey, getCachedResult, setCachedResult]);

  // Auto-search when debounced filters change
  useEffect(() => {
    if (autoSearch) {
      performSearch(debouncedFilters);
    }
  }, [debouncedFilters, performSearch, autoSearch]);

  // Manual search trigger
  const search = useCallback((newFilters?: SearchFilters) => {
    const filtersToUse = newFilters || filters;
    setFilters(filtersToUse);
    performSearch(filtersToUse);
  }, [filters, performSearch]);

  // Update individual filter
  const updateFilter = useCallback(<K extends keyof SearchFilters>(
    key: K,
    value: SearchFilters[K]
  ) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  }, []);

  // Update multiple filters
  const updateFilters = useCallback((newFilters: Partial<SearchFilters>) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters
    }));
  }, []);

  // Clear all filters
  const clearFilters = useCallback(() => {
    const clearedFilters: SearchFilters = {
      query: '',
      categories: [],
      priceMin: undefined,
      priceMax: undefined,
      sortBy: 'relevance',
      page: 1,
      featured: undefined,
      inStock: undefined
    };
    setFilters(clearedFilters);
  }, []);

  // Clear search results
  const clearResults = useCallback(() => {
    setSearchState({
      isLoading: false,
      error: null,
      result: null,
      hasSearched: false
    });
  }, []);

  // Pagination helpers
  const goToPage = useCallback((page: number) => {
    updateFilter('page', page);
  }, [updateFilter]);

  const nextPage = useCallback(() => {
    const currentPage = searchState.result?.page || 1;
    const totalPages = searchState.result?.totalPages || 1;
    
    if (currentPage < totalPages) {
      goToPage(currentPage + 1);
    }
  }, [searchState.result, goToPage]);

  const prevPage = useCallback(() => {
    const currentPage = searchState.result?.page || 1;
    
    if (currentPage > 1) {
      goToPage(currentPage - 1);
    }
  }, [searchState.result, goToPage]);

  // Computed values
  const computedValues = useMemo(() => {
    const result = searchState.result || DEFAULT_RESULT;
    
    return {
      products: result.products,
      totalCount: result.totalCount,
      currentPage: result.page,
      totalPages: result.totalPages,
      suggestions: result.suggestions || [],
      analytics: result.analytics,
      hasProducts: result.products.length > 0,
      hasNextPage: result.page < result.totalPages,
      hasPrevPage: result.page > 1,
      isEmpty: searchState.hasSearched && result.products.length === 0,
      isFirstSearch: !searchState.hasSearched
    };
  }, [searchState]);

  // Clear cache
  const clearCache = useCallback(() => {
    cache.clear();
  }, [cache]);

  return {
    // State
    ...searchState,
    ...computedValues,
    filters,
    debouncedFilters,

    // Actions
    search,
    updateFilter,
    updateFilters,
    clearFilters,
    clearResults,
    clearCache,

    // Pagination
    goToPage,
    nextPage,
    prevPage,

    // Utilities
    getCacheStats: () => ({
      size: cache.size,
      keys: Array.from(cache.keys())
    })
  };
}