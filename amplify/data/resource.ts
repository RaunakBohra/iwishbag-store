import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

const schema = a.schema({
  // Categories
  Category: a
    .model({
      id: a.id().required(),
      name: a.string().required(),
      description: a.string(),
      slug: a.string().required(),
      image: a.string(),
      isActive: a.boolean().default(true),
      sortOrder: a.integer().default(0),
      products: a.hasMany('Product', 'categoryId'),
    })
    .authorization((allow) => [allow.publicApiKey().to(['read']), allow.owner()]),

  // Products
  Product: a
    .model({
      id: a.id().required(),
      name: a.string().required(),
      description: a.string(),
      shortDescription: a.string(),
      slug: a.string().required(),
      sku: a.string().required(),
      price: a.float().required(),
      comparePrice: a.float(),
      costPrice: a.float(),
      trackQuantity: a.boolean().default(true),
      quantity: a.integer().default(0),
      weight: a.float(),
      images: a.string().array(),
      tags: a.string().array(),
      isActive: a.boolean().default(true),
      isFeatured: a.boolean().default(false),
      metaTitle: a.string(),
      metaDescription: a.string(),
      categoryId: a.id(),
      category: a.belongsTo('Category', 'categoryId'),
      orderItems: a.hasMany('OrderItem', 'productId'),
    })
    .authorization((allow) => [allow.publicApiKey().to(['read']), allow.owner()]),

  // Orders
  Order: a
    .model({
      id: a.id().required(),
      orderNumber: a.string().required(),
      status: a.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
      totalAmount: a.float().required(),
      subtotalAmount: a.float().required(),
      taxAmount: a.float().default(0),
      shippingAmount: a.float().default(0),
      discountAmount: a.float().default(0),
      currency: a.string().default('USD'),
      customerEmail: a.email().required(),
      customerName: a.string().required(),
      customerPhone: a.phone(),
      shippingAddress: a.json().required(),
      billingAddress: a.json(),
      paymentMethod: a.string(),
      paymentStatus: a.enum(['pending', 'paid', 'failed', 'refunded']),
      paymentId: a.string(),
      notes: a.string(),
      items: a.hasMany('OrderItem', 'orderId'),
    })
    .authorization((allow) => [allow.owner(), allow.groups(['admin'])]),

  // Order Items
  OrderItem: a
    .model({
      id: a.id().required(),
      orderId: a.id().required(),
      productId: a.id().required(),
      productName: a.string().required(),
      productSku: a.string().required(),
      price: a.float().required(),
      quantity: a.integer().required(),
      totalAmount: a.float().required(),
      order: a.belongsTo('Order', 'orderId'),
      product: a.belongsTo('Product', 'productId'),
    })
    .authorization((allow) => [allow.owner(), allow.groups(['admin'])]),

  // Cart Items (for logged-in users)
  CartItem: a
    .model({
      id: a.id().required(),
      productId: a.id().required(),
      quantity: a.integer().required(),
      product: a.belongsTo('Product', 'productId'),
    })
    .authorization((allow) => [allow.owner()]),

  // Reviews
  Review: a
    .model({
      id: a.id().required(),
      productId: a.id().required(),
      rating: a.integer().required(),
      title: a.string(),
      content: a.string(),
      customerName: a.string().required(),
      customerEmail: a.email().required(),
      isVerified: a.boolean().default(false),
      isActive: a.boolean().default(true),
      product: a.belongsTo('Product', 'productId'),
    })
    .authorization((allow) => [allow.publicApiKey().to(['read']), allow.owner()]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'apiKey',
    apiKeyAuthorizationMode: {
      expiresInDays: 30,
    },
  },
});