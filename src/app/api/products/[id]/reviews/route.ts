import { NextRequest, NextResponse } from 'next/server';
import { 
  validateRequestBody, 
  validateSearchParams, 
  createValidationErrorResponse,
  checkRateLimit,
  createRateLimitErrorResponse,
} from '@/lib/validation';
import { logApiError, logUserAction } from '@/lib/logger';
import { HTTP_STATUS, ERROR_MESSAGES } from '@/lib/constants';
import { onReviewSubmitted } from '@/lib/review-email-integration';
import { z } from 'zod';

// Mock database - replace with actual database operations
const mockReviews: any[] = [];
let reviewIdCounter = 1;

const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  title: z.string().min(1).max(100),
  comment: z.string().min(10).max(1000),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id: productId } = params;
    
    // Rate limiting
    const clientIP = request.ip || request.headers.get('x-forwarded-for') || 'unknown';
    if (!checkRateLimit(`reviews_list_${clientIP}`, 50, 60000)) {
      logApiError('Reviews listing rate limit exceeded', request);
      return createRateLimitErrorResponse();
    }

    const { searchParams } = new URL(request.url);
    
    // Parse filters
    const rating = searchParams.get('rating') ? parseInt(searchParams.get('rating')!) : undefined;
    const verifiedOnly = searchParams.get('verifiedOnly') === 'true';
    const sortBy = searchParams.get('sortBy') || 'newest';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    // Filter reviews for this product
    let productReviews = mockReviews.filter(review => 
      review.productId === productId && review.status === 'approved'
    );

    // Apply filters
    if (rating) {
      productReviews = productReviews.filter(review => review.rating === rating);
    }

    if (verifiedOnly) {
      productReviews = productReviews.filter(review => review.isVerifiedPurchase);
    }

    // Sort reviews
    switch (sortBy) {
      case 'newest':
        productReviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'oldest':
        productReviews.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        break;
      case 'highest_rating':
        productReviews.sort((a, b) => b.rating - a.rating);
        break;
      case 'lowest_rating':
        productReviews.sort((a, b) => a.rating - b.rating);
        break;
      case 'most_helpful':
        productReviews.sort((a, b) => {
          const aHelpful = a.totalVotes > 0 ? a.helpfulVotes / a.totalVotes : 0;
          const bHelpful = b.totalVotes > 0 ? b.helpfulVotes / b.totalVotes : 0;
          return bHelpful - aHelpful;
        });
        break;
    }

    // Calculate statistics
    const stats = {
      totalReviews: productReviews.length,
      averageRating: productReviews.length > 0 
        ? productReviews.reduce((sum, review) => sum + review.rating, 0) / productReviews.length
        : 0,
      ratingBreakdown: {
        5: productReviews.filter(r => r.rating === 5).length,
        4: productReviews.filter(r => r.rating === 4).length,
        3: productReviews.filter(r => r.rating === 3).length,
        2: productReviews.filter(r => r.rating === 2).length,
        1: productReviews.filter(r => r.rating === 1).length,
      },
      verifiedPurchaseCount: productReviews.filter(r => r.isVerifiedPurchase).length,
    };

    // Pagination
    const totalPages = Math.ceil(productReviews.length / limit);
    const startIndex = (page - 1) * limit;
    const paginatedReviews = productReviews.slice(startIndex, startIndex + limit);

    return NextResponse.json({
      reviews: paginatedReviews,
      stats,
      totalPages,
      currentPage: page,
    });

  } catch (error) {
    logApiError('Reviews listing failed', request, error as Error);
    return NextResponse.json(
      { error: ERROR_MESSAGES.INTERNAL_ERROR },
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id: productId } = params;

    // Rate limiting
    const clientIP = request.ip || request.headers.get('x-forwarded-for') || 'unknown';
    if (!checkRateLimit(`review_create_${clientIP}`, 3, 60000)) { // 3 reviews per minute max
      logApiError('Review creation rate limit exceeded', request);
      return createRateLimitErrorResponse();
    }

    // Parse form data (for file uploads)
    const formData = await request.formData();
    const rating = parseInt(formData.get('rating') as string);
    const title = formData.get('title') as string;
    const comment = formData.get('comment') as string;
    
    // Validate review data
    const validation = reviewSchema.safeParse({ rating, title, comment });
    if (!validation.success) {
      return createValidationErrorResponse(validation.error, validation.error.issues);
    }

    // TODO: Get current user from session/token
    const currentUser = {
      id: 'user-123', // This should come from auth
      name: 'John Doe',
      email: 'john@example.com'
    };

    // TODO: Check if user can review this product (has purchased, hasn't reviewed already)
    const canReview = true; // This should be a real check

    if (!canReview) {
      return NextResponse.json(
        { error: 'You cannot review this product' },
        { status: HTTP_STATUS.FORBIDDEN }
      );
    }

    // Handle image uploads (mock - implement actual upload to S3/storage)
    const images: string[] = [];
    const imageFiles = formData.getAll('images') as File[];
    if (imageFiles.length > 0) {
      // TODO: Upload images to storage service
      // For now, create mock URLs
      images.push(...imageFiles.map((_, index) => `https://example.com/review-image-${index}.jpg`));
    }

    // Create review
    const review = {
      id: `review-${reviewIdCounter++}`,
      productId,
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      rating: validation.data.rating,
      title: validation.data.title,
      comment: validation.data.comment,
      isVerifiedPurchase: true, // TODO: Check if user actually purchased this product
      helpfulVotes: 0,
      totalVotes: 0,
      images,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'approved', // In production, this might be 'pending' for moderation
      moderatorNotes: undefined,
    };

    // Store review (mock database)
    mockReviews.push(review);

    logUserAction('Review submitted', currentUser.id, 'submit_review');

    // Send review emails (async, don't wait for completion)
    const productName = `Product ${productId}`; // TODO: Get actual product name from database
    const productUrl = `${process.env.NEXT_PUBLIC_APP_DOMAIN || 'https://iwishbag.store'}/products/${productId}`;
    const requiresModeration = false; // TODO: Implement moderation logic based on content

    onReviewSubmitted(
      review,
      productName,
      productUrl,
      currentUser.email,
      currentUser.name,
      requiresModeration
    );

    return NextResponse.json(review, { status: HTTP_STATUS.CREATED });

  } catch (error) {
    logApiError('Review creation failed', request, error as Error);
    return NextResponse.json(
      { error: ERROR_MESSAGES.INTERNAL_ERROR },
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR }
    );
  }
}