import { NextRequest, NextResponse } from 'next/server';
import { logApiError } from '@/lib/logger';
import { HTTP_STATUS, ERROR_MESSAGES } from '@/lib/constants';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id: productId } = params;

    // TODO: Get current user from session/token
    const currentUser = {
      id: 'user-123', // This should come from auth
      name: 'John Doe',
      email: 'john@example.com'
    };

    if (!currentUser) {
      return NextResponse.json({
        canReview: false,
        reason: 'You must be logged in to review products',
      });
    }

    // TODO: Check if user has purchased this product
    const hasPurchased = true; // This should be a real database check
    
    // TODO: Check if user has already reviewed this product
    const hasExistingReview = false; // This should be a real database check

    if (!hasPurchased) {
      return NextResponse.json({
        canReview: false,
        reason: 'You can only review products you have purchased',
        hasPurchased: false,
        hasExistingReview,
      });
    }

    if (hasExistingReview) {
      return NextResponse.json({
        canReview: false,
        reason: 'You have already reviewed this product',
        hasPurchased: true,
        hasExistingReview: true,
      });
    }

    return NextResponse.json({
      canReview: true,
      hasPurchased: true,
      hasExistingReview: false,
    });

  } catch (error) {
    logApiError('Review eligibility check failed', request, error as Error);
    return NextResponse.json(
      { error: ERROR_MESSAGES.INTERNAL_ERROR },
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}