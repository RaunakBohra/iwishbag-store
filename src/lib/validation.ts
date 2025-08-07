import { z } from 'zod';
import { NextRequest, NextResponse } from 'next/server';

// Common validation schemas
export const emailSchema = z.string().email('Invalid email format').min(5, 'Email must be at least 5 characters');
export const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one uppercase letter, one lowercase letter, and one number');

export const phoneSchema = z.string().optional().refine((phone) => {
  if (!phone) return true;
  return /^\+?[\d\s-()]{10,}$/.test(phone);
}, 'Invalid phone number format');

export const nameSchema = z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name must be less than 100 characters');

export const priceSchema = z.number().positive('Price must be positive').max(999999, 'Price must be reasonable');

export const quantitySchema = z.number().int().positive('Quantity must be a positive integer').max(1000, 'Quantity must be reasonable');

// Order validation schemas
export const orderStatusSchema = z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded']);

export const shippingAddressSchema = z.object({
  name: nameSchema,
  line1: z.string().min(5, 'Address line 1 is required'),
  line2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  postal_code: z.string().min(3, 'Postal code is required').max(20, 'Invalid postal code'),
  country: z.string().length(2, 'Country code must be 2 letters'),
});

export const paymentDetailsSchema = z.object({
  method: z.enum(['stripe', 'paypal']),
  transactionId: z.string().min(1, 'Transaction ID is required'),
  amount: priceSchema,
  currency: z.string().length(3, 'Currency must be 3 letters'),
  status: z.enum(['pending', 'completed', 'failed', 'refunded']),
  paidAt: z.string().optional(),
});

export const orderItemSchema = z.object({
  id: z.string().uuid('Invalid product ID'),
  productId: z.string().uuid('Invalid product ID'),
  name: z.string().min(1, 'Product name is required'),
  price: priceSchema,
  quantity: quantitySchema,
  image: z.string().url('Invalid image URL'),
  sku: z.string().optional(),
});

export const createOrderSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  customerEmail: emailSchema,
  items: z.array(orderItemSchema).min(1, 'At least one item is required'),
  shippingAddress: shippingAddressSchema,
  paymentDetails: paymentDetailsSchema,
  subtotal: priceSchema,
  tax: z.number().min(0, 'Tax cannot be negative'),
  shipping: z.number().min(0, 'Shipping cost cannot be negative'),
  total: priceSchema,
  status: orderStatusSchema,
  notes: z.string().optional(),
});

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
  trackingNumber: z.string().optional(),
  notes: z.string().optional(),
});

// Payment validation schemas
export const paymentDataSchema = z.object({
  items: z.array(z.object({
    id: z.string(),
    name: z.string().min(1, 'Product name is required'),
    price: priceSchema,
    quantity: quantitySchema,
    image: z.string().url('Invalid image URL').optional(),
  })),
  totalAmount: priceSchema,
  currency: z.string().length(3, 'Currency must be 3 letters'),
  customerEmail: emailSchema,
  shippingAddress: shippingAddressSchema.optional(),
});

// Product validation schemas
export const createProductSchema = z.object({
  name: z.string().min(1, 'Product name is required').max(200, 'Name too long'),
  description: z.string().optional(),
  shortDescription: z.string().optional(),
  sku: z.string().min(1, 'SKU is required'),
  price: priceSchema,
  comparePrice: z.number().positive().optional(),
  costPrice: z.number().positive().optional(),
  quantity: z.number().int().min(0, 'Quantity cannot be negative').optional(),
  weight: z.number().positive().optional(),
  images: z.array(z.string().url()).optional(),
  tags: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  categoryId: z.string().uuid().optional(),
});

// Search and filter validation
export const searchParamsSchema = z.object({
  q: z.string().max(100, 'Search query too long').optional(),
  category: z.string().max(50, 'Category name too long').optional(),
  minPrice: z.string().transform(Number).refine(n => n >= 0, 'Min price must be positive').optional(),
  maxPrice: z.string().transform(Number).refine(n => n >= 0, 'Max price must be positive').optional(),
  page: z.string().transform(Number).refine(n => n > 0, 'Page must be positive').optional(),
  limit: z.string().transform(Number).refine(n => n > 0 && n <= 100, 'Limit must be between 1-100').optional(),
});

// Validation middleware
export function validateRequestBody<T>(schema: z.ZodSchema<T>) {
  return async (request: NextRequest) => {
    try {
      const body = await request.json();
      const validatedData = schema.parse(body);
      return { success: true, data: validatedData };
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.errors.map(err => `${err.path.join('.')}: ${err.message}`).join(', ');
        return {
          success: false,
          error: `Validation error: ${errorMessages}`,
          details: error.errors,
        };
      }
      return {
        success: false,
        error: 'Invalid JSON format',
      };
    }
  };
}

export function validateSearchParams<T>(schema: z.ZodSchema<T>, searchParams: URLSearchParams) {
  try {
    const params = Object.fromEntries(searchParams.entries());
    const validatedParams = schema.parse(params);
    return { success: true, data: validatedParams };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.errors.map(err => `${err.path.join('.')}: ${err.message}`).join(', ');
      return {
        success: false,
        error: `Validation error: ${errorMessages}`,
        details: error.errors,
      };
    }
    return {
      success: false,
      error: 'Invalid search parameters',
    };
  }
}

// Sanitization helpers
export function sanitizeString(str: string): string {
  return str
    .trim()
    .replace(/[<>]/g, '') // Remove basic HTML tags
    .replace(/['"]/g, '') // Remove quotes
    .substring(0, 1000); // Limit length
}

export function sanitizeSearchTerm(term: string): string {
  return term
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Only allow alphanumeric, spaces, and hyphens
    .substring(0, 100); // Limit search term length
}

// Rate limiting helper (basic implementation)
const requestCounts = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(identifier: string, maxRequests = 100, windowMs = 60000): boolean {
  const now = Date.now();
  const requestInfo = requestCounts.get(identifier);

  if (!requestInfo || now > requestInfo.resetTime) {
    requestCounts.set(identifier, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (requestInfo.count >= maxRequests) {
    return false;
  }

  requestInfo.count++;
  return true;
}

export function createValidationErrorResponse(error: string, details?: any) {
  return NextResponse.json(
    {
      error: 'Validation failed',
      message: error,
      details,
    },
    { status: 400 }
  );
}

export function createRateLimitErrorResponse() {
  return NextResponse.json(
    {
      error: 'Rate limit exceeded',
      message: 'Too many requests. Please try again later.',
    },
    { status: 429 }
  );
}