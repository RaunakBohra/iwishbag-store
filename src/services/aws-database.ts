import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, GetCommand, ScanCommand, QueryCommand, UpdateCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import { getCurrentUser } from 'aws-amplify/auth';
import amplifyOutputs from '../amplify_outputs.json';

// Initialize DynamoDB client
const ddbClient = new DynamoDBClient({ 
  region: amplifyOutputs.data.aws_project_region,
  // Use default credential provider chain (works for local development)
  credentials: process.env.NODE_ENV === 'development' ? {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  } : undefined
});
const docClient = DynamoDBDocumentClient.from(ddbClient);

// Table names from amplify outputs
const TABLES = amplifyOutputs.custom.dynamodb_tables;

// Types
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  sortOrder: number;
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
      const response = await docClient.send(new ScanCommand({
        TableName: TABLES.categories
      }));
      return response.Items as Category[] || [];
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  },

  async createCategory(category: Omit<Category, 'id'>): Promise<Category> {
    const id = `category_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newCategory: Category = { id, ...category };
    
    await docClient.send(new PutCommand({
      TableName: TABLES.categories,
      Item: newCategory
    }));
    
    return newCategory;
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
      let command;
      
      if (options?.category) {
        // Query by category using GSI
        command = new QueryCommand({
          TableName: TABLES.products,
          IndexName: 'by-category',
          KeyConditionExpression: 'categoryId = :categoryId',
          ExpressionAttributeValues: {
            ':categoryId': options.category
          },
          Limit: options?.limit
        });
      } else {
        // Scan all products
        command = new ScanCommand({
          TableName: TABLES.products,
          Limit: options?.limit
        });
      }
      
      const response = await docClient.send(command);
      let products = response.Items as Product[] || [];
      
      // Apply search filter if provided
      if (options?.search) {
        const searchTerm = options.search.toLowerCase();
        products = products.filter(product => 
          product.name.toLowerCase().includes(searchTerm) ||
          product.description.toLowerCase().includes(searchTerm) ||
          (product.tags && product.tags.some(tag => tag.toLowerCase().includes(searchTerm)))
        );
      }
      
      return products;
    } catch (error) {
      console.error('Error fetching products:', error);
      return [];
    }
  },

  async getProduct(id: string): Promise<Product | null> {
    try {
      const response = await docClient.send(new GetCommand({
        TableName: TABLES.products,
        Key: { id }
      }));
      return response.Item as Product || null;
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
    
    await docClient.send(new PutCommand({
      TableName: TABLES.products,
      Item: newProduct
    }));
    
    return newProduct;
  }
};

// Cart Service
export const cartService = {
  async addToCart(productId: string, quantity: number = 1): Promise<void> {
    try {
      const user = await getCurrentUser();
      const id = `cart_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const cartItem: CartItem = {
        id,
        userId: user.userId,
        productId,
        quantity,
        addedAt: new Date().toISOString()
      };
      
      await docClient.send(new PutCommand({
        TableName: TABLES.cart_items,
        Item: cartItem
      }));
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    }
  },

  async getCartItems(sessionId?: string): Promise<CartItem[]> {
    try {
      let command;
      
      try {
        const user = await getCurrentUser();
        command = new QueryCommand({
          TableName: TABLES.cart_items,
          IndexName: 'by-user',
          KeyConditionExpression: 'userId = :userId',
          ExpressionAttributeValues: {
            ':userId': user.userId
          }
        });
      } catch {
        // User not authenticated, use session ID
        if (sessionId) {
          command = new QueryCommand({
            TableName: TABLES.cart_items,
            IndexName: 'by-session',
            KeyConditionExpression: 'sessionId = :sessionId',
            ExpressionAttributeValues: {
              ':sessionId': sessionId
            }
          });
        } else {
          return [];
        }
      }
      
      const response = await docClient.send(command);
      return response.Items as CartItem[] || [];
    } catch (error) {
      console.error('Error fetching cart items:', error);
      return [];
    }
  },

  async removeFromCart(itemId: string): Promise<void> {
    try {
      await docClient.send(new DeleteCommand({
        TableName: TABLES.cart_items,
        Key: { id: itemId }
      }));
    } catch (error) {
      console.error('Error removing from cart:', error);
      throw error;
    }
  },

  async updateCartItem(itemId: string, quantity: number): Promise<void> {
    try {
      await docClient.send(new UpdateCommand({
        TableName: TABLES.cart_items,
        Key: { id: itemId },
        UpdateExpression: 'SET quantity = :quantity',
        ExpressionAttributeValues: {
          ':quantity': quantity
        }
      }));
    } catch (error) {
      console.error('Error updating cart item:', error);
      throw error;
    }
  },

  async clearCart(sessionId?: string): Promise<void> {
    try {
      const items = await this.getCartItems(sessionId);
      
      // Delete all items
      for (const item of items) {
        await this.removeFromCart(item.id);
      }
    } catch (error) {
      console.error('Error clearing cart:', error);
      throw error;
    }
  }
};

// Helper function to get current user ID or session ID
export async function getUserOrSessionId(): Promise<{ userId?: string; sessionId?: string }> {
  try {
    const user = await getCurrentUser();
    return { userId: user.userId };
  } catch {
    // Generate or retrieve session ID from localStorage
    let sessionId = '';
    if (typeof window !== 'undefined') {
      sessionId = localStorage.getItem('iwishbag-session-id') || 
        `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('iwishbag-session-id', sessionId);
    }
    return { sessionId };
  }
}