import { NextRequest, NextResponse } from 'next/server';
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

// Table names
const TABLES = {
  categories: 'iwishbag-categories',
  products: 'iwishbag-products',
  cart_items: 'iwishbag-cart-items',
  orders: 'iwishbag-orders'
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
  {
    name: 'Fashion',
    slug: 'fashion',
    description: 'Trendy fashion items and clothing',
    sortOrder: 5
  },
  {
    name: 'Home & Garden',
    slug: 'home-garden',
    description: 'Products for home and garden improvement',
    sortOrder: 6
  }
];

const sampleProducts = [
  {
    name: 'Premium Wireless Headphones',
    description: 'Experience exceptional sound quality with our premium wireless headphones. Featuring active noise cancellation, 30-hour battery life, and premium comfort padding.',
    shortDescription: 'Premium wireless headphones with active noise cancellation',
    slug: 'premium-wireless-headphones',
    sku: 'PWH-001',
    price: 199.99,
    comparePrice: 249.99,
    costPrice: 120.00,
    quantity: 50,
    weight: 0.28,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=500'
    ],
    tags: ['wireless', 'headphones', 'audio', 'noise-cancelling'],
    isFeatured: true,
    metaTitle: 'Premium Wireless Headphones - iwishBag',
    metaDescription: 'Shop premium wireless headphones with active noise cancellation and 30-hour battery life.',
    categorySlug: 'electronics'
  },
  {
    name: 'Smart Fitness Watch',
    description: 'Track your health and fitness goals with our advanced smartwatch. Features heart rate monitoring, GPS, and 7-day battery life.',
    shortDescription: 'Advanced smartwatch with health tracking',
    slug: 'smart-fitness-watch',
    sku: 'SFW-001',
    price: 299.99,
    comparePrice: 399.99,
    costPrice: 180.00,
    quantity: 25,
    weight: 0.045,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
      'https://images.unsplash.com/photo-1579586337278-3f436f25d4d6?w=500'
    ],
    tags: ['smartwatch', 'fitness', 'health', 'wearable'],
    isFeatured: true,
    metaTitle: 'Smart Fitness Watch - iwishBag',
    metaDescription: 'Advanced smartwatch with heart rate monitoring, GPS, and 7-day battery life.',
    categorySlug: 'wearables'
  }
];

async function seedCategories() {
  const createdCategories = [];
  
  for (const category of sampleCategories) {
    try {
      const id = `category_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const newCategory = { id, ...category };
      
      await docClient.send(new PutCommand({
        TableName: TABLES.categories,
        Item: newCategory
      }));
      
      createdCategories.push(newCategory);
      console.log(`✅ Created category: ${category.name}`);
    } catch (error) {
      console.error(`❌ Failed to create category ${category.name}:`, error);
    }
  }
  
  return createdCategories;
}

async function seedProducts(categories: Array<{ id: string, slug: string }>) {
  const categoryMap = new Map(categories.map(cat => [cat.slug, cat.id]));
  const createdProducts = [];
  
  for (const product of sampleProducts) {
    try {
      const categoryId = categoryMap.get(product.categorySlug);
      if (!categoryId) {
        console.warn(`⚠️  Category not found for slug: ${product.categorySlug}`);
        continue;
      }
      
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
    } catch (error) {
      console.error(`❌ Failed to create product ${product.name}:`, error);
    }
  }
  
  return createdProducts;
}

export async function POST(request: NextRequest) {
  try {
    console.log('🚀 Starting data seeding process...');
    
    // First seed categories
    const categories = await seedCategories();
    
    if (categories.length === 0) {
      return NextResponse.json(
        { error: 'No categories were created. Cannot seed products.' },
        { status: 400 }
      );
    }
    
    // Then seed products
    const products = await seedProducts(categories);
    
    console.log(`🎉 Data seeding complete!`);
    console.log(`📊 Summary:`);
    console.log(`   Categories created: ${categories.length}`);
    console.log(`   Products created: ${products.length}`);
    
    return NextResponse.json({
      success: true,
      categories: categories.length,
      products: products.length,
      message: 'Data seeding completed successfully'
    });
  } catch (error) {
    console.error('💥 Error during data seeding:', error);
    return NextResponse.json(
      { error: 'Data seeding failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ 
    message: 'Seed API endpoint',
    endpoints: {
      POST: 'Seed database with sample data'
    }
  });
}