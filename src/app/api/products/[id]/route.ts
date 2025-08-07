import { NextRequest, NextResponse } from 'next/server';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand } from '@aws-sdk/lib-dynamodb';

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
  products: 'iwishbag-products',
  categories: 'iwishbag-categories',
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Product ID is required' },
        { status: 400 }
      );
    }

    // Get the specific product by ID
    const productResponse = await docClient.send(new GetCommand({
      TableName: TABLES.products,
      Key: { id }
    }));

    if (!productResponse.Item) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    const product = productResponse.Item;

    // Get the category information
    let category = null;
    if (product.categoryId) {
      try {
        const categoryResponse = await docClient.send(new GetCommand({
          TableName: TABLES.categories,
          Key: { id: product.categoryId }
        }));
        category = categoryResponse.Item || null;
      } catch (error) {
        console.warn('Could not fetch category:', error);
      }
    }

    return NextResponse.json({
      success: true,
      product: product,
      category: category
    });
    
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch product', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}