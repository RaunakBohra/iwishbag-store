// Simplified database service using AWS Amplify client
import { generateClient } from 'aws-amplify/data';

// Generate the Amplify client
const client = generateClient();

// Types (basic interface definitions)
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  sortOrder: number;
  isActive?: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  shortDescription: string;
  slug: string;
  sku: string;
  price: number;
  comparePrice?: number;
  costPrice?: number;
  quantity: number;
  weight?: number;
  images?: string[];
  tags?: string[];
  categoryId: string;
  isFeatured?: boolean;
  isActive?: boolean;
  trackQuantity?: boolean;
  metaTitle?: string;
  metaDescription?: string;
}

export interface CartItem {
  id: string;
  userId?: string;
  sessionId?: string;
  productId: string;
  quantity: number;
  addedAt: string;
}

// Category Service
export const categoryService = {
  async getCategories(): Promise<Category[]> {
    try {
      // For now, return some default categories for testing
      return [
        { id: '1', name: 'Electronics', slug: 'electronics', description: 'Electronic devices', sortOrder: 1, isActive: true },
        { id: '2', name: 'Fashion', slug: 'fashion', description: 'Clothing and accessories', sortOrder: 2, isActive: true },
        { id: '3', name: 'Home & Garden', slug: 'home-garden', description: 'Home improvement', sortOrder: 3, isActive: true }
      ];
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  },

  async createCategory(category: Omit<Category, 'id'>): Promise<Category> {
    const id = `category_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newCategory: Category = { id, ...category };
    
    try {
      // In a real implementation, this would save to the database
      console.log('Created category:', newCategory);
      return newCategory;
    } catch (error) {
      console.error('Error creating category:', error);
      throw error;
    }
  }
};

// Product Service
export const productService = {
  async getProducts(options?: {
    category?: string;
    search?: string;
    limit?: number;
  }): Promise<Product[]> {
    try {
      // For now, return mock data for testing
      const mockProducts: Product[] = [
        {
          id: '1',
          name: 'Premium Wireless Headphones',
          description: 'High-quality wireless headphones with noise cancellation',
          shortDescription: 'Premium wireless headphones',
          slug: 'premium-wireless-headphones',
          sku: 'PWH-001',
          price: 199.99,
          comparePrice: 249.99,
          costPrice: 120.00,
          quantity: 25,
          weight: 0.8,
          categoryId: '1',
          images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'],
          tags: ['electronics', 'headphones', 'wireless'],
          isFeatured: true,
          isActive: true,
          trackQuantity: true,
          metaTitle: 'Premium Wireless Headphones',
          metaDescription: 'Shop premium wireless headphones'
        },
        {
          id: '2',
          name: 'Smart Fitness Watch',
          description: 'Advanced fitness tracker with health monitoring',
          shortDescription: 'Smart fitness tracker',
          slug: 'smart-fitness-watch',
          sku: 'SFW-002',
          price: 299.99,
          quantity: 12,
          categoryId: '1',
          images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'],
          tags: ['electronics', 'fitness', 'watch'],
          isFeatured: true,
          isActive: true,
          trackQuantity: true,
        },
        {
          id: '3',
          name: 'Eco-Friendly Water Bottle',
          description: 'Sustainable water bottle from recycled materials',
          shortDescription: 'Eco-friendly water bottle',
          slug: 'eco-water-bottle',
          sku: 'EWB-003',
          price: 24.99,
          quantity: 0, // Out of stock
          categoryId: '3',
          images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500'],
          tags: ['eco-friendly', 'bottle', 'sustainable'],
          isFeatured: false,
          isActive: true,
          trackQuantity: true,
        }
      ];

      let filteredProducts = mockProducts;

      // Apply search filter
      if (options?.search) {
        const searchTerm = options.search.toLowerCase();
        filteredProducts = filteredProducts.filter(product => 
          product.name.toLowerCase().includes(searchTerm) ||
          product.description.toLowerCase().includes(searchTerm) ||
          (product.tags && product.tags.some(tag => tag.toLowerCase().includes(searchTerm)))
        );
      }

      // Apply category filter
      if (options?.category && options.category !== 'All') {
        filteredProducts = filteredProducts.filter(product => {
          // Map category names to IDs for filtering
          const categoryMap: Record<string, string> = {
            'Electronics': '1',
            'Fashion': '2',
            'Home & Garden': '3'
          };
          return product.categoryId === categoryMap[options.category || ''];
        });
      }

      // Apply limit
      if (options?.limit) {
        filteredProducts = filteredProducts.slice(0, options.limit);
      }

      return filteredProducts;
    } catch (error) {
      console.error('Error fetching products:', error);
      return [];
    }
  },

  async getProduct(id: string): Promise<Product | null> {
    try {
      const products = await this.getProducts();
      return products.find(p => p.id === id) || null;
    } catch (error) {
      console.error('Error fetching product:', error);
      return null;
    }
  },

  async createProduct(product: Omit<Product, 'id'>): Promise<Product> {
    const id = `product_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newProduct: Product = { 
      id, 
      ...product,
      isActive: product.isActive ?? true,
      trackQuantity: product.trackQuantity ?? true
    };
    
    try {
      // In a real implementation, this would save to the database
      console.log('Created product:', newProduct);
      return newProduct;
    } catch (error) {
      console.error('Error creating product:', error);
      throw error;
    }
  }
};

// Cart Service (simplified)
export const cartService = {
  async addToCart(productId: string, quantity: number = 1): Promise<void> {
    try {
      console.log(`Adding ${quantity} of product ${productId} to cart`);
      // In a real implementation, this would save to the database
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    }
  },

  async getCartItems(): Promise<CartItem[]> {
    try {
      // Return empty cart for now
      return [];
    } catch (error) {
      console.error('Error fetching cart items:', error);
      return [];
    }
  },

  async removeFromCart(itemId: string): Promise<void> {
    try {
      console.log(`Removing item ${itemId} from cart`);
      // In a real implementation, this would remove from the database
    } catch (error) {
      console.error('Error removing from cart:', error);
      throw error;
    }
  },

  async updateCartItem(itemId: string, quantity: number): Promise<void> {
    try {
      console.log(`Updating item ${itemId} quantity to ${quantity}`);
      // In a real implementation, this would update the database
    } catch (error) {
      console.error('Error updating cart item:', error);
      throw error;
    }
  },

  async clearCart(): Promise<void> {
    try {
      console.log('Clearing cart');
      // In a real implementation, this would clear the database
    } catch (error) {
      console.error('Error clearing cart:', error);
      throw error;
    }
  }
};

// Helper function to get current user ID or session ID  
export async function getUserOrSessionId(): Promise<{ userId?: string; sessionId?: string }> {
  try {
    // In a real implementation, this would get the current user from Amplify Auth
    // For now, generate a session ID
    let sessionId = '';
    if (typeof window !== 'undefined') {
      sessionId = localStorage.getItem('iwishbag-session-id') || 
        `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('iwishbag-session-id', sessionId);
    }
    return { sessionId };
  } catch (error) {
    console.error('Error getting user/session ID:', error);
    return { sessionId: 'anonymous' };
  }
}