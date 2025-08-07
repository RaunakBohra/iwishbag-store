import { productService, categoryService } from '@/services/aws-database';

async function seedTestData() {
  try {
    console.log('Starting to seed test data...');

    // Create test categories
    console.log('Creating test categories...');
    const categories = [
      {
        name: "Electronics",
        slug: "electronics", 
        description: "Electronic devices and gadgets",
        sortOrder: 1
      },
      {
        name: "Fashion",
        slug: "fashion",
        description: "Clothing and accessories", 
        sortOrder: 2
      },
      {
        name: "Home & Garden",
        slug: "home-garden",
        description: "Home improvement and garden supplies",
        sortOrder: 3
      }
    ];

    const createdCategories = [];
    for (const category of categories) {
      try {
        const created = await categoryService.createCategory(category);
        createdCategories.push(created);
        console.log(`Created category: ${created.name}`);
      } catch (error) {
        console.log(`Category ${category.name} might already exist, skipping...`);
      }
    }

    // Create test products
    console.log('Creating test products...');
    const products = [
      {
        name: "Premium Wireless Headphones",
        description: "High-quality wireless headphones with noise cancellation and 30-hour battery life.",
        shortDescription: "Premium wireless headphones with noise cancellation",
        slug: "premium-wireless-headphones",
        sku: "PWH-001",
        price: 199.99,
        comparePrice: 249.99,
        costPrice: 120.00,
        quantity: 25,
        weight: 0.8,
        categoryId: createdCategories[0]?.id || '',
        images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"],
        tags: ["electronics", "headphones", "wireless", "audio"],
        isFeatured: true,
        isActive: true,
        trackQuantity: true,
        metaTitle: "Premium Wireless Headphones - iwishBag",
        metaDescription: "Shop premium wireless headphones with noise cancellation"
      },
      {
        name: "Smart Fitness Watch",
        description: "Advanced fitness tracker with heart rate monitoring, GPS, and health insights.",
        shortDescription: "Advanced fitness tracker with health monitoring",
        slug: "smart-fitness-watch",
        sku: "SFW-002",
        price: 299.99,
        comparePrice: 349.99,
        costPrice: 180.00,
        quantity: 12,
        weight: 0.05,
        categoryId: createdCategories[0]?.id || '',
        images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"],
        tags: ["electronics", "fitness", "watch", "health"],
        isFeatured: true,
        isActive: true,
        trackQuantity: true,
        metaTitle: "Smart Fitness Watch - iwishBag",
        metaDescription: "Track your fitness goals with our advanced smartwatch"
      },
      {
        name: "Eco-Friendly Water Bottle",
        description: "Sustainable water bottle made from recycled materials. BPA-free and dishwasher safe.",
        shortDescription: "Sustainable water bottle from recycled materials",
        slug: "eco-friendly-water-bottle",
        sku: "EWB-003",
        price: 24.99,
        comparePrice: 34.99,
        costPrice: 8.50,
        quantity: 0, // Out of stock for testing
        weight: 0.3,
        categoryId: createdCategories[2]?.id || '',
        images: ["https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500"],
        tags: ["eco-friendly", "water-bottle", "sustainable", "home"],
        isFeatured: true,
        isActive: true,
        trackQuantity: true,
        metaTitle: "Eco-Friendly Water Bottle - iwishBag",
        metaDescription: "Stay hydrated sustainably with our eco-friendly water bottle"
      },
      {
        name: "Designer Leather Handbag",
        description: "Elegant leather handbag with premium craftsmanship and multiple compartments.",
        shortDescription: "Elegant leather handbag with premium craftsmanship",
        slug: "designer-leather-handbag",
        sku: "DLH-004",
        price: 199.99,
        costPrice: 75.00,
        quantity: 8, // Low stock for testing
        weight: 0.6,
        categoryId: createdCategories[1]?.id || '',
        images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500"],
        tags: ["fashion", "handbag", "leather", "designer"],
        isFeatured: false,
        isActive: true,
        trackQuantity: true,
        metaTitle: "Designer Leather Handbag - iwishBag",
        metaDescription: "Elegant leather handbag for the modern woman"
      },
      {
        name: "Bluetooth Portable Speaker",
        description: "Compact Bluetooth speaker with 360-degree sound and waterproof design.",
        shortDescription: "Compact Bluetooth speaker with 360-degree sound",
        slug: "bluetooth-portable-speaker",
        sku: "BPS-005",
        price: 79.99,
        comparePrice: 99.99,
        costPrice: 35.00,
        quantity: 45,
        weight: 0.5,
        categoryId: createdCategories[0]?.id || '',
        images: ["https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500"],
        tags: ["electronics", "speaker", "bluetooth", "audio", "portable"],
        isFeatured: false,
        isActive: true,
        trackQuantity: true,
        metaTitle: "Bluetooth Portable Speaker - iwishBag",
        metaDescription: "Portable Bluetooth speaker with amazing sound quality"
      }
    ];

    for (const product of products) {
      try {
        const created = await productService.createProduct(product);
        console.log(`Created product: ${created.name} (${created.sku})`);
      } catch (error) {
        console.error(`Failed to create product ${product.name}:`, error);
      }
    }

    console.log('✅ Test data seeding completed successfully!');
    console.log(`Created ${createdCategories.length} categories and ${products.length} products`);

  } catch (error) {
    console.error('❌ Error seeding test data:', error);
  }
}

// Run the seeding
seedTestData();