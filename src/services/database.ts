import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';

// Generate the Amplify Data client
const client = generateClient<Schema>();

// Export client for direct API routes usage
export { client };

// Product services using AWS Amplify
export const productService = {
  // Get all products with optional filtering
  async getProducts(options?: {
    category?: string
    search?: string
    limit?: number
    nextToken?: string
  }) {
    try {
      let listProducts = client.models.Product.list({
        limit: options?.limit || 20,
        nextToken: options?.nextToken,
      });

      // Apply category filter
      if (options?.category && options.category !== 'all') {
        // We'll need to get category ID first, then filter by it
        const categories = await client.models.Category.list({
          filter: { slug: { eq: options.category } }
        });
        
        if (categories.data.length > 0) {
          listProducts = client.models.Product.list({
            filter: { categoryId: { eq: categories.data[0].id } },
            limit: options?.limit || 20,
            nextToken: options?.nextToken,
          });
        }
      }

      // Apply search filter (basic implementation)
      if (options?.search) {
        listProducts = client.models.Product.list({
          filter: {
            or: [
              { name: { contains: options.search } },
              { description: { contains: options.search } }
            ]
          },
          limit: options?.limit || 20,
          nextToken: options?.nextToken,
        });
      }

      const result = await listProducts;
      return result.data;
    } catch (error) {
      console.error('Failed to fetch products:', error);
      return [];
    }
  },

  // Get single product by ID
  async getProduct(id: string) {
    try {
      const result = await client.models.Product.get({ id });
      return result.data;
    } catch (error) {
      console.error('Failed to fetch product:', error);
      return null;
    }
  },

  // Get featured products (marked as featured)
  async getFeaturedProducts(limit = 6) {
    try {
      const result = await client.models.Product.list({
        filter: { 
          and: [
            { isFeatured: { eq: true } },
            { isActive: { eq: true } }
          ]
        },
        limit
      });
      return result.data;
    } catch (error) {
      console.error('Failed to fetch featured products:', error);
      return [];
    }
  },

  // Search products
  async searchProducts(searchTerm: string, limit = 20) {
    try {
      const result = await client.models.Product.list({
        filter: {
          and: [
            {
              or: [
                { name: { contains: searchTerm } },
                { description: { contains: searchTerm } },
                { tags: { contains: searchTerm } }
              ]
            },
            { isActive: { eq: true } }
          ]
        },
        limit
      });
      return result.data;
    } catch (error) {
      console.error('Failed to search products:', error);
      return [];
    }
  },

  // Create product (admin only)
  async createProduct(productData: {
    name: string
    description?: string
    price: number
    comparePrice?: number
    categoryId?: string
    images?: string[]
    sku: string
    slug: string
    quantity?: number
  }) {
    try {
      const result = await client.models.Product.create(productData);
      return result.data;
    } catch (error) {
      console.error('Failed to create product:', error);
      throw error;
    }
  }
};

// Category services using AWS Amplify
export const categoryService = {
  // Get all categories
  async getCategories() {
    try {
      const result = await client.models.Category.list({
        filter: { isActive: { eq: true } }
      });
      return result.data;
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      return [];
    }
  },

  // Get category by slug
  async getCategoryBySlug(slug: string) {
    try {
      const result = await client.models.Category.list({
        filter: { slug: { eq: slug } }
      });
      return result.data[0] || null;
    } catch (error) {
      console.error('Failed to fetch category:', error);
      return null;
    }
  }
};

// Cart services using AWS Amplify (for authenticated users)
export const cartService = {
  // Add item to cart (authenticated users only)
  async addToCart(productId: string, quantity = 1) {
    try {
      // Check if item already exists in cart
      const existingItems = await client.models.CartItem.list({
        filter: { productId: { eq: productId } }
      });

      if (existingItems.data.length > 0) {
        // Update existing item
        const existingItem = existingItems.data[0];
        const result = await client.models.CartItem.update({
          id: existingItem.id,
          quantity: existingItem.quantity + quantity
        });
        return result.data;
      } else {
        // Create new item
        const result = await client.models.CartItem.create({
          productId,
          quantity
        });
        return result.data;
      }
    } catch (error) {
      console.error('Failed to add to cart:', error);
      throw error;
    }
  },

  // Get cart items (authenticated users only)
  async getCartItems() {
    try {
      const result = await client.models.CartItem.list();
      return result.data;
    } catch (error) {
      console.error('Failed to fetch cart items:', error);
      return [];
    }
  },

  // Update cart item quantity
  async updateCartItem(id: string, quantity: number) {
    try {
      const result = await client.models.CartItem.update({
        id,
        quantity
      });
      return result.data;
    } catch (error) {
      console.error('Failed to update cart item:', error);
      throw error;
    }
  },

  // Remove item from cart
  async removeFromCart(id: string) {
    try {
      await client.models.CartItem.delete({ id });
    } catch (error) {
      console.error('Failed to remove from cart:', error);
      throw error;
    }
  },

  // Clear cart
  async clearCart() {
    try {
      const items = await client.models.CartItem.list();
      for (const item of items.data) {
        await client.models.CartItem.delete({ id: item.id });
      }
    } catch (error) {
      console.error('Failed to clear cart:', error);
      throw error;
    }
  }
};

// Order services using AWS Amplify
export const orderService = {
  // Create new order
  async createOrder(orderData: {
    orderNumber: string
    totalAmount: number
    subtotalAmount: number
    taxAmount?: number
    shippingAmount?: number
    customerEmail: string
    customerName: string
    customerPhone?: string
    shippingAddress: Record<string, unknown>
    billingAddress?: Record<string, unknown>
    paymentMethod?: string
    items: Array<{
      productId: string
      productName: string
      productSku: string
      price: number
      quantity: number
      totalAmount: number
    }>
  }) {
    try {
      // Create order
      const order = await client.models.Order.create({
        orderNumber: orderData.orderNumber,
        status: 'pending',
        totalAmount: orderData.totalAmount,
        subtotalAmount: orderData.subtotalAmount,
        taxAmount: orderData.taxAmount || 0,
        shippingAmount: orderData.shippingAmount || 0,
        customerEmail: orderData.customerEmail,
        customerName: orderData.customerName,
        customerPhone: orderData.customerPhone,
        shippingAddress: orderData.shippingAddress,
        billingAddress: orderData.billingAddress,
        paymentMethod: orderData.paymentMethod,
        paymentStatus: 'pending'
      });

      // Create order items
      if (order.data) {
        for (const item of orderData.items) {
          await client.models.OrderItem.create({
            orderId: order.data.id,
            productId: item.productId,
            productName: item.productName,
            productSku: item.productSku,
            price: item.price,
            quantity: item.quantity,
            totalAmount: item.totalAmount
          });
        }
      }

      return order.data;
    } catch (error) {
      console.error('Failed to create order:', error);
      throw error;
    }
  },

  // Get user orders (authenticated users only)
  async getUserOrders() {
    try {
      const result = await client.models.Order.list();
      return result.data;
    } catch (error) {
      console.error('Failed to fetch user orders:', error);
      return [];
    }
  },

  // Get order by ID
  async getOrder(id: string) {
    try {
      const result = await client.models.Order.get({ id });
      return result.data;
    } catch (error) {
      console.error('Failed to fetch order:', error);
      return null;
    }
  }
};

// Analytics services
export const analyticsService = {
  // Get product analytics
  async getProductStats() {
    try {
      const products = await client.models.Product.list();
      const totalProducts = products.data.length;
      const activeProducts = products.data.filter(p => p.isActive).length;
      const inactiveProducts = totalProducts - activeProducts;

      return {
        totalProducts,
        activeProducts,
        inactiveProducts
      };
    } catch (error) {
      console.error('Failed to get product stats:', error);
      return {
        totalProducts: 0,
        activeProducts: 0,
        inactiveProducts: 0
      };
    }
  },

  // Get category distribution
  async getCategoryStats() {
    try {
      const products = await client.models.Product.list();
      const categories = await client.models.Category.list();
      
      const categoryMap = new Map(categories.data.map(cat => [cat.id, cat.name]));
      
      const categoryCount = products.data.reduce((acc, product) => {
        const categoryName = categoryMap.get(product.categoryId || '') || 'Uncategorized';
        acc[categoryName] = (acc[categoryName] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return categoryCount;
    } catch (error) {
      console.error('Failed to get category stats:', error);
      return {};
    }
  }
};