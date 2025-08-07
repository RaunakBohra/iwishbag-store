import { NextRequest, NextResponse } from 'next/server';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, ScanCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';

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

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const limit = searchParams.get('limit');

    let command;
    
    if (category && category !== 'all') {
      // First get the category ID from the slug
      const categoriesResponse = await docClient.send(new ScanCommand({
        TableName: TABLES.categories,
        FilterExpression: '#slug = :slug',
        ExpressionAttributeNames: {
          '#slug': 'slug'
        },
        ExpressionAttributeValues: {
          ':slug': category
        }
      }));
      
      const categoryData = categoriesResponse.Items?.[0];
      if (categoryData) {
        // Query by category using GSI
        command = new QueryCommand({
          TableName: TABLES.products,
          IndexName: 'by-category',
          KeyConditionExpression: 'categoryId = :categoryId',
          ExpressionAttributeValues: {
            ':categoryId': categoryData.id
          },
          Limit: limit ? parseInt(limit) : undefined
        });
      } else {
        // Category not found, return empty result
        return NextResponse.json({
          success: true,
          products: [],
          count: 0
        });
      }
    } else {
      // Scan all products
      command = new ScanCommand({
        TableName: TABLES.products,
        Limit: limit ? parseInt(limit) : undefined
      });
    }
    
    const response = await docClient.send(command);
    let products = response.Items || [];
    
    // Apply search filter if provided
    if (search) {
      const searchTerm = search.toLowerCase();
      products = products.filter(product => 
        product.name?.toLowerCase().includes(searchTerm) ||
        product.description?.toLowerCase().includes(searchTerm) ||
        (product.tags && product.tags.some((tag: string) => tag.toLowerCase().includes(searchTerm)))
      );
    }
    
    return NextResponse.json({
      success: true,
      products: products,
      count: products.length
    });
    
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch products', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}