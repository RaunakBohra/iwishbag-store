// Mock database service for development when AWS credentials are not available
import type { Product, Category, CartItem } from './aws-database';

// Mock data for development
const mockCategories: Category[] = [
  {
    id: "electronics",
    name: "Electronics",
    slug: "electronics",
    description: "Electronic devices and gadgets",
    sortOrder: 1
  },
  {
    id: "wearables",
    name: "Wearables",
    slug: "wearables", 
    description: "Smart watches and fitness trackers",
    sortOrder: 2
  },
  {
    id: "lifestyle",
    name: "Lifestyle",
    slug: "lifestyle",
    description: "Lifestyle and everyday products",
    sortOrder: 3
  }
];

const mockProducts: Product[] = [
  {
    id: "1",
    name: "Premium Wireless Headphones",
    price: 199.99,
    comparePrice: 249.99,
    quantity: 50,
    description: "Experience exceptional sound quality with our premium wireless headphones featuring active noise cancellation, 30-hour battery life, and premium comfort design.",
    shortDescription: "Premium wireless headphones with active noise cancellation",
    slug: "premium-wireless-headphones",
    sku: "PWH-001",
    categoryId: "electronics",
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'],
    isFeatured: true,
    isActive: true,
    trackQuantity: true
  },
  {
    id: "2",
    name: "Smart Fitness Watch",
    price: 299.99,
    comparePrice: 399.99,
    quantity: 25,
    description: "Track your health and fitness goals with our advanced smartwatch featuring heart rate monitoring, GPS tracking, and 7-day battery life.",
    shortDescription: "Advanced smartwatch with health tracking",
    slug: "smart-fitness-watch",
    sku: "SFW-001",
    categoryId: "wearables",
    images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'],
    isFeatured: true,
    isActive: true,
    trackQuantity: true
  },
  {
    id: "3",
    name: "Eco-Friendly Water Bottle",
    price: 24.99,
    comparePrice: 34.99,
    quantity: 100,
    description: "Stay hydrated sustainably with our eco-friendly water bottle made from recycled materials. BPA-free and dishwasher safe.",
    shortDescription: "Sustainable water bottle made from recycled materials",
    slug: "eco-friendly-water-bottle",
    sku: "EWB-001",
    categoryId: "lifestyle",
    images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500'],
    isFeatured: true,
    isActive: true,
    trackQuantity: true
  },
  {
    id: "4",
    name: "Bluetooth Speaker",
    price: 89.99,
    comparePrice: 119.99,
    quantity: 75,
    description: "Portable Bluetooth speaker with 360-degree sound, waterproof design, and 12-hour battery life perfect for any adventure.",
    shortDescription: "Waterproof Bluetooth speaker with 360-degree sound",
    slug: "bluetooth-speaker",
    sku: "BTS-001", 
    categoryId: "electronics",
    images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500'],
    isFeatured: false,
    isActive: true,
    trackQuantity: true
  }
];

let mockCartItems: CartItem[] = [];

// Mock Category Service
export const mockCategoryService = {
  async getAll(): Promise<{ success: boolean; categories?: Category[]; error?: string }> {
    try {
      return { success: true, categories: mockCategories };
    } catch (error) {
      return { success: false, error: 'Failed to fetch categories' };
    }
  },

  async getBySlug(slug: string): Promise<{ success: boolean; category?: Category; error?: string }> {
    try {
      const category = mockCategories.find(cat => cat.slug === slug);
      if (!category) {
        return { success: false, error: 'Category not found' };
      }
      return { success: true, category };
    } catch (error) {
      return { success: false, error: 'Failed to fetch category' };
    }
  },

  async getById(id: string): Promise<{ success: boolean; category?: Category; error?: string }> {
    try {
      const category = mockCategories.find(cat => cat.id === id);
      if (!category) {
        return { success: false, error: 'Category not found' };
      }
      return { success: true, category };
    } catch (error) {
      return { success: false, error: 'Failed to fetch category' };
    }
  }
};

// Mock Product Service
export const mockProductService = {
  async getAll(): Promise<{ success: boolean; products?: Product[]; error?: string }> {
    try {
      return { success: true, products: mockProducts };
    } catch (error) {
      return { success: false, error: 'Failed to fetch products' };
    }
  },

  async getFeatured(): Promise<{ success: boolean; products?: Product[]; error?: string }> {
    try {
      const featuredProducts = mockProducts.filter(product => product.isFeatured);
      return { success: true, products: featuredProducts };
    } catch (error) {
      return { success: false, error: 'Failed to fetch featured products' };
    }
  },

  async getByCategory(categoryId: string): Promise<{ success: boolean; products?: Product[]; error?: string }> {
    try {
      const products = mockProducts.filter(product => product.categoryId === categoryId);
      return { success: true, products };
    } catch (error) {
      return { success: false, error: 'Failed to fetch products by category' };
    }
  },

  async getBySlug(slug: string): Promise<{ success: boolean; product?: Product; error?: string }> {
    try {
      const product = mockProducts.find(p => p.slug === slug);
      if (!product) {
        return { success: false, error: 'Product not found' };
      }
      return { success: true, product };
    } catch (error) {
      return { success: false, error: 'Failed to fetch product' };
    }
  },

  async getById(id: string): Promise<{ success: boolean; product?: Product; error?: string }> {
    try {
      const product = mockProducts.find(p => p.id === id);
      if (!product) {
        return { success: false, error: 'Product not found' };
      }
      return { success: true, product };
    } catch (error) {
      return { success: false, error: 'Failed to fetch product' };
    }
  },

  async search(query: string): Promise<{ success: boolean; products?: Product[]; error?: string }> {
    try {
      const searchTerm = query.toLowerCase();
      const products = mockProducts.filter(product =>
        product.name.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm) ||
        product.shortDescription.toLowerCase().includes(searchTerm)
      );
      return { success: true, products };
    } catch (error) {
      return { success: false, error: 'Failed to search products' };
    }
  }
};

// Mock Cart Service
export const mockCartService = {
  async addToCart(productId: string, quantity: number = 1): Promise<{ success: boolean; error?: string }> {
    try {
      const existingItem = mockCartItems.find(item => item.productId === productId);
      
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        const newItem: CartItem = {
          id: `cart_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          productId,
          quantity,
          sessionId: 'mock_session',
          addedAt: new Date().toISOString()
        };
        mockCartItems.push(newItem);
      }
      
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Failed to add item to cart' };
    }
  },

  async getCartItems(): Promise<CartItem[]> {
    return mockCartItems;
  },

  async updateCartItem(itemId: string, quantity: number): Promise<{ success: boolean; error?: string }> {
    try {
      const item = mockCartItems.find(item => item.id === itemId);
      if (!item) {
        return { success: false, error: 'Cart item not found' };
      }
      
      item.quantity = quantity;
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Failed to update cart item' };
    }
  },

  async removeFromCart(itemId: string): Promise<{ success: boolean; error?: string }> {
    try {
      mockCartItems = mockCartItems.filter(item => item.id !== itemId);
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Failed to remove item from cart' };
    }
  },

  async clearCart(sessionId?: string): Promise<{ success: boolean; error?: string }> {
    try {
      if (sessionId) {
        mockCartItems = mockCartItems.filter(item => item.sessionId !== sessionId);
      } else {
        mockCartItems = [];
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Failed to clear cart' };
    }
  }
};

// Check if we should use mock data (when AWS credentials are missing or invalid)
export const shouldUseMockData = () => {
  const hasValidCredentials = 
    process.env.AWS_ACCESS_KEY_ID && 
    process.env.AWS_SECRET_ACCESS_KEY &&
    process.env.AWS_ACCESS_KEY_ID !== 'your_aws_access_key_here' &&
    process.env.AWS_SECRET_ACCESS_KEY !== 'your_aws_secret_key_here';
    
  return process.env.NODE_ENV === 'development' && !hasValidCredentials;
};