import { z } from 'zod';

// Base API response schema
export const apiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.string().optional(),
  details: z.any().optional(),
  timestamp: z.string(),
});

// Product schemas
export const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number().positive(),
  comparePrice: z.number().positive().optional(),
  quantity: z.number().min(0),
  description: z.string(),
  shortDescription: z.string().optional(),
  slug: z.string(),
  sku: z.string(),
  categoryId: z.string(),
  images: z.array(z.string()).optional(),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  trackQuantity: z.boolean().default(true),
});

export const productsResponseSchema = apiResponseSchema.extend({
  data: z.object({
    products: z.array(productSchema),
    total: z.number().optional(),
    page: z.number().optional(),
    totalPages: z.number().optional(),
  }).optional(),
});

// Category schemas
export const categorySchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  description: z.string().optional(),
  image: z.string().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().optional(),
});

export const categoriesResponseSchema = apiResponseSchema.extend({
  data: z.object({
    categories: z.array(categorySchema),
  }).optional(),
});

// Order schemas
export const orderItemSchema = z.object({
  id: z.string(),
  productId: z.string(),
  name: z.string(),
  price: z.number().positive(),
  quantity: z.number().positive(),
  image: z.string().optional(),
});

export const shippingAddressSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  address1: z.string().min(1, 'Address is required'),
  address2: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  postalCode: z.string().min(1, 'Postal code is required'),
  country: z.string().min(1, 'Country is required'),
});

export const paymentDetailsSchema = z.object({
  method: z.enum(['credit_card', 'paypal', 'stripe', 'bank_transfer']),
  transactionId: z.string().optional(),
  last4: z.string().optional(),
  brand: z.string().optional(),
});

export const orderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  userId: z.string(),
  customerEmail: z.string().email(),
  items: z.array(orderItemSchema),
  shippingAddress: shippingAddressSchema,
  paymentDetails: paymentDetailsSchema,
  subtotal: z.number().min(0),
  tax: z.number().min(0),
  shipping: z.number().min(0),
  total: z.number().min(0),
  status: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded']),
  createdAt: z.string(),
  updatedAt: z.string(),
  deliveredAt: z.string().optional(),
  trackingNumber: z.string().optional(),
  notes: z.string().optional(),
});

export const ordersResponseSchema = apiResponseSchema.extend({
  data: z.array(orderSchema).optional(),
});

export const orderResponseSchema = apiResponseSchema.extend({
  data: orderSchema.optional(),
});

// API validation helper functions
export const validateApiResponse = <T>(
  schema: z.ZodSchema<T>, 
  data: unknown
): { success: true; data: T } | { success: false; error: z.ZodError } => {
  try {
    const validatedData = schema.parse(data);
    return { success: true, data: validatedData };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error };
    }
    throw error;
  }
};

// Type extraction from schemas
export type Product = z.infer<typeof productSchema>;
export type ProductsResponse = z.infer<typeof productsResponseSchema>;
export type Category = z.infer<typeof categorySchema>;
export type CategoriesResponse = z.infer<typeof categoriesResponseSchema>;
export type Order = z.infer<typeof orderSchema>;
export type OrderItem = z.infer<typeof orderItemSchema>;
export type ShippingAddress = z.infer<typeof shippingAddressSchema>;
export type PaymentDetails = z.infer<typeof paymentDetailsSchema>;
export type OrdersResponse = z.infer<typeof ordersResponseSchema>;
export type OrderResponse = z.infer<typeof orderResponseSchema>;

// Response validation middleware for API routes
export const withValidation = <T>(
  schema: z.ZodSchema<T>
) => (
  handler: (validatedData: T, request: Request) => Promise<Response>
) => {
  return async (request: Request): Promise<Response> => {
    try {
      const body = await request.json();
      const validation = validateApiResponse(schema, body);
      
      if (!validation.success) {
        return Response.json({
          success: false,
          error: 'Validation failed',
          details: validation.error.issues,
          timestamp: new Date().toISOString(),
        }, { status: 400 });
      }
      
      return await handler(validation.data, request);
    } catch (error) {
      return Response.json({
        success: false,
        error: 'Invalid request body',
        timestamp: new Date().toISOString(),
      }, { status: 400 });
    }
  };
};