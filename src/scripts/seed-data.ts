import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../../amplify/data/resource';

// Generate the Amplify Data client
const client = generateClient<Schema>();

// Sample categories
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

// Sample products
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
  },
  {
    name: 'Ultra HD 4K Webcam',
    description: 'Professional 4K webcam with auto-focus and noise-cancelling microphone. Perfect for video conferences, streaming, and content creation.',
    shortDescription: 'Professional 4K webcam for streaming',
    slug: 'ultra-hd-4k-webcam',
    sku: 'UHW-001',
    price: 129.99,
    comparePrice: 179.99,
    costPrice: 75.00,
    quantity: 35,
    weight: 0.15,
    images: [
      'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=500'
    ],
    tags: ['webcam', '4k', 'streaming', 'conference'],
    isFeatured: false,
    categorySlug: 'electronics'
  },
  {
    name: 'Eco-Friendly Water Bottle',
    description: 'Sustainable stainless steel water bottle with double-wall insulation. Keeps drinks cold for 24 hours or hot for 12 hours.',
    shortDescription: 'Sustainable steel water bottle',
    slug: 'eco-friendly-water-bottle',
    sku: 'EWB-001',
    price: 24.99,
    comparePrice: 34.99,
    costPrice: 12.00,
    quantity: 0,
    weight: 0.32,
    images: [
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500'
    ],
    tags: ['water-bottle', 'eco-friendly', 'sustainable', 'steel'],
    isFeatured: false,
    categorySlug: 'lifestyle'
  },
  {
    name: 'Leather Laptop Bag',
    description: 'Premium genuine leather laptop bag with padded compartments and multiple pockets. Perfect for professionals.',
    shortDescription: 'Premium leather laptop bag',
    slug: 'leather-laptop-bag',
    sku: 'LLB-001',
    price: 129.99,
    comparePrice: 179.99,
    costPrice: 65.00,
    quantity: 20,
    weight: 1.2,
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500'
    ],
    tags: ['laptop-bag', 'leather', 'professional', 'business'],
    isFeatured: true,
    categorySlug: 'accessories'
  },
  {
    name: 'Organic Cotton T-Shirt',
    description: 'Comfortable organic cotton t-shirt with modern fit. Sustainably sourced and ethically produced.',
    shortDescription: 'Organic cotton t-shirt',
    slug: 'organic-cotton-tshirt',
    sku: 'OCT-001',
    price: 29.99,
    comparePrice: 39.99,
    costPrice: 15.00,
    quantity: 150,
    weight: 0.2,
    images: [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500'
    ],
    tags: ['t-shirt', 'organic', 'cotton', 'sustainable'],
    isFeatured: false,
    categorySlug: 'fashion'
  },
  {
    name: 'Smart LED Light Bulb Set',
    description: 'Set of 4 smart LED bulbs with 16 million colors, dimming, and voice control compatibility.',
    shortDescription: 'Smart LED light bulbs set of 4',
    slug: 'smart-led-light-bulb-set',
    sku: 'SLB-001',
    price: 59.99,
    comparePrice: 79.99,
    costPrice: 30.00,
    quantity: 75,
    weight: 0.4,
    images: [
      'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=500'
    ],
    tags: ['smart-home', 'led', 'lighting', 'voice-control'],
    isFeatured: false,
    categorySlug: 'home-garden'
  },
  {
    name: 'Wireless Charging Pad',
    description: 'Fast wireless charging pad compatible with all Qi-enabled devices. Sleek design with LED indicator and overheating protection.',
    shortDescription: 'Fast wireless charging pad',
    slug: 'wireless-charging-pad',
    sku: 'WCP-001',
    price: 49.99,
    comparePrice: 69.99,
    costPrice: 25.00,
    quantity: 100,
    weight: 0.12,
    images: [
      'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=500'
    ],
    tags: ['wireless', 'charging', 'qi', 'phone-accessories'],
    isFeatured: true,
    categorySlug: 'electronics'
  }
];

export async function seedCategories() {
  console.log('🌱 Seeding categories...');
  
  const createdCategories = [];
  
  for (const category of sampleCategories) {
    try {
      const result = await client.models.Category.create(category);
      if (result.data) {
        createdCategories.push(result.data);
        console.log(`✅ Created category: ${category.name}`);
      }
    } catch (error) {
      console.error(`❌ Failed to create category ${category.name}:`, error);
    }
  }
  
  return createdCategories;
}

export async function seedProducts(categories: Array<{ id: string, slug: string }>) {
  console.log('🛍️  Seeding products...');
  
  // Create a map for quick category lookup
  const categoryMap = new Map(categories.map(cat => [cat.slug, cat.id]));
  
  const createdProducts = [];
  
  for (const product of sampleProducts) {
    try {
      const categoryId = categoryMap.get(product.categorySlug);
      if (!categoryId) {
        console.warn(`⚠️  Category not found for slug: ${product.categorySlug}`);
        continue;
      }
      
      const { categorySlug, ...productData } = product;
      
      const result = await client.models.Product.create({
        ...productData,
        categoryId,
        isActive: true,
        trackQuantity: true
      });
      
      if (result.data) {
        createdProducts.push(result.data);
        console.log(`✅ Created product: ${product.name}`);
      }
    } catch (error) {
      console.error(`❌ Failed to create product ${product.name}:`, error);
    }
  }
  
  return createdProducts;
}

export async function seedAllData() {
  try {
    console.log('🚀 Starting data seeding process...');
    
    // First seed categories
    const categories = await seedCategories();
    
    if (categories.length === 0) {
      console.error('❌ No categories were created. Cannot seed products.');
      return;
    }
    
    // Then seed products
    const products = await seedProducts(categories);
    
    console.log(`🎉 Data seeding complete!`);
    console.log(`📊 Summary:`);
    console.log(`   Categories created: ${categories.length}`);
    console.log(`   Products created: ${products.length}`);
    
    return {
      categories,
      products
    };
  } catch (error) {
    console.error('💥 Error during data seeding:', error);
    throw error;
  }
}

// Export individual functions for selective seeding
export { sampleCategories, sampleProducts };