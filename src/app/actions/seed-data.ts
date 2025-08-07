'use server'

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';

// Initialize DynamoDB client (server-side)
const ddbClient = new DynamoDBClient({ 
  region: process.env.AWS_REGION || 'ap-southeast-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  }
});
const docClient = DynamoDBDocumentClient.from(ddbClient);

const TABLES = {
  categories: 'iwishbag-categories',
  products: 'iwishbag-products',
};

// Sample data
const sampleCategories = [
  {
    name: 'Electronics',
    slug: 'electronics',
    description: 'Latest electronic gadgets and devices',
    sortOrder: 1
  },
  {
    name: 'Wearables',
    slug: 'wearables', 
    description: 'Smart watches, fitness trackers and wearable technology',
    sortOrder: 2
  },
  {
    name: 'Lifestyle',
    slug: 'lifestyle',
    description: 'Lifestyle products for everyday living',
    sortOrder: 3
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description: 'Various accessories and add-ons',
    sortOrder: 4
  },
];

const sampleProducts = [
  {
    name: 'Premium Wireless Headphones',
    description: 'Experience exceptional sound quality with our premium wireless headphones.',
    shortDescription: 'Premium wireless headphones with active noise cancellation',
    slug: 'premium-wireless-headphones',
    sku: 'PWH-001',
    price: 199.99,
    comparePrice: 249.99,
    costPrice: 120.00,
    quantity: 50,
    weight: 0.28,
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'],
    tags: ['wireless', 'headphones', 'audio', 'noise-cancelling'],
    isFeatured: true,
    categorySlug: 'electronics'
  },
  {
    name: 'Smart Fitness Watch',
    description: 'Track your health and fitness goals with our advanced smartwatch.',
    shortDescription: 'Advanced smartwatch with health tracking',
    slug: 'smart-fitness-watch',
    sku: 'SFW-001',
    price: 299.99,
    comparePrice: 399.99,
    costPrice: 180.00,
    quantity: 25,
    weight: 0.045,
    images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'],
    tags: ['smartwatch', 'fitness', 'health', 'wearable'],
    isFeatured: true,
    categorySlug: 'wearables'
  }
];

export async function seedDatabase() {
  try {
    console.log('🚀 Starting server action seeding...');
    
    const createdCategories = [];
    
    // Seed categories
    for (const category of sampleCategories) {
      const id = `category_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const newCategory = { id, ...category };
      
      await docClient.send(new PutCommand({
        TableName: TABLES.categories,
        Item: newCategory
      }));
      
      createdCategories.push(newCategory);
      console.log(`✅ Created category: ${category.name}`);
    }
    
    // Seed products  
    const categoryMap = new Map(createdCategories.map(cat => [cat.slug, cat.id]));
    const createdProducts = [];
    
    for (const product of sampleProducts) {
      const categoryId = categoryMap.get(product.categorySlug);
      if (!categoryId) continue;
      
      const id = `product_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const { categorySlug, ...productData } = product;
      
      const newProduct = {
        id,
        ...productData,
        categoryId,
        isActive: true,
        trackQuantity: true
      };
      
      await docClient.send(new PutCommand({
        TableName: TABLES.products,
        Item: newProduct
      }));
      
      createdProducts.push(newProduct);
      console.log(`✅ Created product: ${product.name}`);
    }
    
    return {
      success: true,
      categories: createdCategories.length,
      products: createdProducts.length,
      message: 'Database seeded successfully using server action!'
    };
    
  } catch (error) {
    console.error('💥 Server action seeding error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}