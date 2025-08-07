// API Rate Limits
export const RATE_LIMITS = {
  ORDER_CREATE: { maxRequests: 10, windowMs: 60000 }, // 10 orders per minute
  ORDER_LIST: { maxRequests: 50, windowMs: 60000 },   // 50 requests per minute
  PRODUCT_LIST: { maxRequests: 100, windowMs: 60000 }, // 100 requests per minute
  PAYMENT_CREATE: { maxRequests: 5, windowMs: 60000 },  // 5 payment attempts per minute
  DEFAULT: { maxRequests: 100, windowMs: 60000 },
} as const;

// Database Table Names
export const DB_TABLES = {
  PRODUCTS: 'iwishbag-products',
  CATEGORIES: 'iwishbag-categories',
  ORDERS: 'iwishbag-orders',
  USERS: 'iwishbag-users',
} as const;

// AWS Configuration
export const AWS_CONFIG = {
  REGION: process.env.AWS_REGION || 'ap-southeast-1',
  DDB_TIMEOUT: 5000, // 5 seconds
  MAX_RETRIES: 3,
} as const;

// Payment Configuration
export const PAYMENT_CONFIG = {
  DEFAULT_CURRENCY: 'USD',
  TAX_RATE: 0.08, // 8% default tax rate
  DEFAULT_SHIPPING_COST: 10.00,
  FREE_SHIPPING_THRESHOLD: 50.00,
  MIN_PAYMENT_AMOUNT: 0.50,
  MAX_PAYMENT_AMOUNT: 999999.99,
} as const;

// Order Configuration
export const ORDER_CONFIG = {
  ORDER_NUMBER_PREFIX: 'IWB',
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  MAX_ITEMS_PER_ORDER: 50,
  ORDER_TIMEOUT_HOURS: 24,
} as const;

// Product Configuration
export const PRODUCT_CONFIG = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  MAX_PRODUCT_IMAGES: 10,
  MAX_PRODUCT_NAME_LENGTH: 200,
  MAX_DESCRIPTION_LENGTH: 2000,
  MIN_PRICE: 0.01,
  MAX_PRICE: 999999.99,
  DEFAULT_WEIGHT: 1.0, // kg
} as const;

// Validation Limits
export const VALIDATION_LIMITS = {
  MAX_STRING_LENGTH: 1000,
  MAX_SEARCH_TERM_LENGTH: 100,
  MIN_PASSWORD_LENGTH: 8,
  MAX_PASSWORD_LENGTH: 100,
  MIN_NAME_LENGTH: 2,
  MAX_NAME_LENGTH: 100,
  MAX_EMAIL_LENGTH: 254,
  MAX_PHONE_LENGTH: 20,
  MAX_ADDRESS_LENGTH: 200,
  MAX_POSTAL_CODE_LENGTH: 20,
} as const;

// Order Status Flow
export const ORDER_STATUS_FLOW = {
  VALID_TRANSITIONS: {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['processing', 'cancelled'],
    processing: ['shipped', 'cancelled'],
    shipped: ['delivered'],
    delivered: ['refunded'],
    cancelled: [],
    refunded: [],
  },
  CANCELLABLE_STATUSES: ['pending', 'confirmed'],
  REFUNDABLE_STATUSES: ['confirmed', 'processing', 'shipped', 'delivered'],
} as const;

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
} as const;

// Cache Configuration
export const CACHE_CONFIG = {
  PRODUCT_LIST_TTL: 300, // 5 minutes
  CATEGORY_LIST_TTL: 3600, // 1 hour  
  USER_SESSION_TTL: 86400, // 24 hours
  CART_TTL: 604800, // 7 days
  DEFAULT_TTL: 300, // 5 minutes
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  VALIDATION_FAILED: 'Validation failed',
  UNAUTHORIZED: 'Unauthorized access',
  NOT_FOUND: 'Resource not found',
  RATE_LIMIT_EXCEEDED: 'Rate limit exceeded',
  INTERNAL_ERROR: 'Internal server error',
  INVALID_CREDENTIALS: 'Invalid credentials',
  ORDER_NOT_CANCELLABLE: 'Order cannot be cancelled in current status',
  PAYMENT_FAILED: 'Payment processing failed',
  INSUFFICIENT_INVENTORY: 'Insufficient inventory',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  ORDER_CREATED: 'Order created successfully',
  ORDER_UPDATED: 'Order updated successfully',
  ORDER_CANCELLED: 'Order cancelled successfully',
  PAYMENT_COMPLETED: 'Payment completed successfully',
  PRODUCT_CREATED: 'Product created successfully',
  PRODUCT_UPDATED: 'Product updated successfully',
} as const;

// Regex Patterns
export const REGEX_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^\+?[\d\s\-\(\)]{10,}$/,
  POSTAL_CODE: /^[A-Z0-9\s\-]{3,20}$/i,
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/,
  SKU: /^[A-Z0-9\-_]{3,20}$/i,
  CURRENCY_CODE: /^[A-Z]{3}$/,
  COUNTRY_CODE: /^[A-Z]{2}$/i,
  UUID: /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  SAFE_STRING: /^[\w\s\-\.\,\!\?]*$/,
} as const;

// Feature Flags
export const FEATURE_FLAGS = {
  ENABLE_REVIEWS: true,
  ENABLE_WISHLIST: true,
  ENABLE_NOTIFICATIONS: false,
  ENABLE_ANALYTICS: false,
  ENABLE_ADMIN_PANEL: true,
  MAINTENANCE_MODE: false,
} as const;

// Environment Configuration
export const ENV_CONFIG = {
  IS_DEVELOPMENT: process.env.NODE_ENV === 'development',
  IS_PRODUCTION: process.env.NODE_ENV === 'production',
  APP_NAME: process.env.NEXT_PUBLIC_APP_NAME || 'iwishBag Store',
  APP_DOMAIN: process.env.NEXT_PUBLIC_APP_DOMAIN || 'localhost:3000',
  SUPPORT_EMAIL: 'support@iwishbag.store',
  CONTACT_PHONE: '1-800-IWISHBAG',
} as const;