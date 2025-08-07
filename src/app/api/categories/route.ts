import { NextResponse } from 'next/server';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, ScanCommand } from '@aws-sdk/lib-dynamodb';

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
};

export async function GET() {
  try {
    const response = await docClient.send(new ScanCommand({
      TableName: TABLES.categories
    }));
    
    const categories = (response.Items || []).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    
    return NextResponse.json({
      success: true,
      categories: categories,
      count: categories.length
    });
    
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch categories', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}