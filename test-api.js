#!/usr/bin/env node

async function testAPI() {
  console.log('🧪 Testing API endpoints...');
  
  try {
    // Test categories endpoint
    console.log('\n📁 Testing categories endpoint...');
    const categoriesResponse = await fetch('http://localhost:3000/api/categories');
    const categoriesText = await categoriesResponse.text();
    
    if (categoriesResponse.ok) {
      try {
        const categoriesData = JSON.parse(categoriesText);
        console.log('✅ Categories API working!');
        console.log(`📊 Found ${categoriesData.categories?.length || 0} categories`);
        if (categoriesData.categories) {
          categoriesData.categories.slice(0, 3).forEach(cat => {
            console.log(`   - ${cat.name} (${cat.slug})`);
          });
        }
      } catch (parseError) {
        console.log('❌ Categories API returned non-JSON:', categoriesText.substring(0, 200));
      }
    } else {
      console.log(`❌ Categories API error: ${categoriesResponse.status} - ${categoriesText.substring(0, 200)}`);
    }

    // Test products endpoint  
    console.log('\n🛍️  Testing products endpoint...');
    const productsResponse = await fetch('http://localhost:3000/api/products');
    const productsText = await productsResponse.text();
    
    if (productsResponse.ok) {
      try {
        const productsData = JSON.parse(productsText);
        console.log('✅ Products API working!');
        console.log(`📊 Found ${productsData.products?.length || 0} products`);
        if (productsData.products) {
          productsData.products.slice(0, 3).forEach(product => {
            console.log(`   - ${product.name} - $${product.price}`);
          });
        }
      } catch (parseError) {
        console.log('❌ Products API returned non-JSON:', productsText.substring(0, 200));
      }
    } else {
      console.log(`❌ Products API error: ${productsResponse.status} - ${productsText.substring(0, 200)}`);
    }

    console.log('\n✨ API testing complete!');
    
  } catch (error) {
    console.error('💥 API test failed:', error.message);
  }
}

testAPI();