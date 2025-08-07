import { NextRequest, NextResponse } from 'next/server';
import { SearchService, type SearchFilters } from '@/lib/search-service';
import type { Product } from '@/services/aws-database';

// Mock products for demonstration - in production, this would come from database
const mockProducts: Product[] = [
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
  },
  {
    id: "9", name: "Gaming Keyboard", price: 149.99, comparePrice: 199.99, quantity: 35,
    description: "Mechanical gaming keyboard with RGB backlighting, programmable keys, and ultra-responsive switches. Built for competitive gaming and productivity.",
    shortDescription: "Mechanical gaming keyboard with RGB", slug: "gaming-keyboard",
    sku: "GK-001", categoryId: "electronics", images: ['https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=500'],
    isFeatured: true, isActive: true, trackQuantity: true
  },
  {
    id: "10", name: "Running Shoes", price: 119.99, comparePrice: 159.99, quantity: 80,
    description: "High-performance running shoes with advanced cushioning, breathable mesh upper, and durable rubber outsole. Designed for comfort and speed.",
    shortDescription: "High-performance running shoes", slug: "running-shoes",
    sku: "RS-001", categoryId: "footwear", images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500'],
    isFeatured: false, isActive: true, trackQuantity: true
  }
];

// Security: Rate limiting (in production, use Redis or similar)
const requestCounts = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 60; // requests per minute
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute

function checkRateLimit(clientId: string): boolean {
  const now = Date.now();
  const clientLimit = requestCounts.get(clientId);

  if (!clientLimit || now > clientLimit.resetTime) {
    requestCounts.set(clientId, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (clientLimit.count >= RATE_LIMIT) {
    return false;
  }

  clientLimit.count++;
  return true;
}

function getClientId(request: NextRequest): string {
  // In production, use actual client identification
  return request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'anonymous';
}

function validateSearchParams(searchParams: URLSearchParams): { filters: SearchFilters; errors: string[] } {
  const errors: string[] = [];
  const filters: SearchFilters = {};

  // Query validation
  const query = searchParams.get('q')?.trim();
  if (query) {
    if (query.length > 100) {
      errors.push('Query too long (max 100 characters)');
    } else {
      filters.query = query;
    }
  }

  // Categories validation
  const categories = searchParams.get('categories');
  if (categories) {
    const categoryList = categories.split(',').map(c => c.trim()).filter(Boolean);
    if (categoryList.length > 10) {
      errors.push('Too many categories (max 10)');
    } else {
      filters.categories = categoryList;
    }
  }

  // Price range validation
  const priceMin = searchParams.get('priceMin');
  if (priceMin) {
    const min = parseFloat(priceMin);
    if (isNaN(min) || min < 0) {
      errors.push('Invalid minimum price');
    } else {
      filters.priceMin = min;
    }
  }

  const priceMax = searchParams.get('priceMax');
  if (priceMax) {
    const max = parseFloat(priceMax);
    if (isNaN(max) || max < 0) {
      errors.push('Invalid maximum price');
    } else {
      filters.priceMax = max;
    }
  }

  if (filters.priceMin && filters.priceMax && filters.priceMin > filters.priceMax) {
    errors.push('Minimum price cannot be greater than maximum price');
  }

  // Sort validation
  const sortBy = searchParams.get('sortBy');
  if (sortBy) {
    const validSorts = ['relevance', 'price-low', 'price-high', 'name', 'featured', 'newest', 'popularity'];
    if (!validSorts.includes(sortBy)) {
      errors.push('Invalid sort option');
    } else {
      filters.sortBy = sortBy;
    }
  }

  // Pagination validation
  const page = searchParams.get('page');
  if (page) {
    const pageNum = parseInt(page);
    if (isNaN(pageNum) || pageNum < 1 || pageNum > 1000) {
      errors.push('Invalid page number (1-1000)');
    } else {
      filters.page = pageNum;
    }
  }

  const limit = searchParams.get('limit');
  if (limit) {
    const limitNum = parseInt(limit);
    if (isNaN(limitNum) || limitNum < 1 || limitNum > 50) {
      errors.push('Invalid limit (1-50)');
    } else {
      filters.limit = limitNum;
    }
  }

  // Boolean filters
  const featured = searchParams.get('featured');
  if (featured) {
    filters.featured = featured === 'true';
  }

  const inStock = searchParams.get('inStock');
  if (inStock) {
    filters.inStock = inStock === 'true';
  }

  return { filters, errors };
}

export async function GET(request: NextRequest) {
  try {
    // Rate limiting check
    const clientId = getClientId(request);
    if (!checkRateLimit(clientId)) {
      return NextResponse.json(
        { 
          error: 'Rate limit exceeded. Please try again later.',
          retryAfter: 60 
        },
        { status: 429 }
      );
    }

    // Parse and validate search parameters
    const searchParams = request.nextUrl.searchParams;
    const { filters, errors } = validateSearchParams(searchParams);

    if (errors.length > 0) {
      return NextResponse.json(
        { 
          error: 'Invalid search parameters',
          details: errors 
        },
        { status: 400 }
      );
    }

    // Perform search using SearchService
    const searchResult = await SearchService.search(mockProducts, filters);

    // Add cache headers for better performance
    const response = NextResponse.json({
      success: true,
      data: searchResult,
      timestamp: Date.now(),
    });

    // Cache for 5 minutes (same as SearchService cache)
    response.headers.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=60');
    
    // CORS headers
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type');

    return response;

  } catch (error) {
    console.error('Search API error:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: 'Search service temporarily unavailable'
      },
      { status: 500 }
    );
  }
}

// Handle OPTIONS for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

// Search analytics endpoint
export async function POST(request: NextRequest) {
  try {
    const clientId = getClientId(request);
    if (!checkRateLimit(clientId)) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      );
    }

    const body = await request.json();
    
    // Log search analytics (in production, send to analytics service)
    console.log('Search Analytics:', {
      query: body.query,
      resultsCount: body.resultsCount,
      clickedResult: body.clickedResult,
      timestamp: Date.now(),
      clientId,
    });

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Search analytics error:', error);
    return NextResponse.json(
      { error: 'Failed to log analytics' },
      { status: 500 }
    );
  }
}