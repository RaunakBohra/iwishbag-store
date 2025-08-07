// Product Reviews & Ratings System
export interface ProductReview {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userEmail: string;
  rating: number; // 1-5 stars
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  helpfulVotes: number;
  totalVotes: number;
  images?: string[]; // Review photos
  createdAt: string;
  updatedAt: string;
  status: 'approved' | 'pending' | 'rejected';
  moderatorNotes?: string;
}

export interface ReviewStats {
  totalReviews: number;
  averageRating: number;
  ratingBreakdown: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  verifiedPurchaseCount: number;
}

export interface ReviewFilters {
  rating?: number;
  verifiedOnly?: boolean;
  sortBy?: 'newest' | 'oldest' | 'highest_rating' | 'lowest_rating' | 'most_helpful';
  page?: number;
  limit?: number;
}

export interface ReviewFormData {
  rating: number;
  title: string;
  comment: string;
  images?: File[];
}

export class ReviewService {
  /**
   * Get reviews for a product
   */
  static async getProductReviews(
    productId: string, 
    filters?: ReviewFilters
  ): Promise<{
    reviews: ProductReview[];
    stats: ReviewStats;
    totalPages: number;
    currentPage: number;
  }> {
    try {
      const params = new URLSearchParams();
      if (filters?.rating) params.append('rating', filters.rating.toString());
      if (filters?.verifiedOnly) params.append('verifiedOnly', 'true');
      if (filters?.sortBy) params.append('sortBy', filters.sortBy);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());

      const response = await fetch(`/api/products/${productId}/reviews?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch reviews');
      }

      return await response.json();
    } catch (error) {
      console.error('Get product reviews error:', error);
      return {
        reviews: [],
        stats: {
          totalReviews: 0,
          averageRating: 0,
          ratingBreakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
          verifiedPurchaseCount: 0,
        },
        totalPages: 0,
        currentPage: 1,
      };
    }
  }

  /**
   * Submit a new review
   */
  static async submitReview(
    productId: string,
    reviewData: ReviewFormData
  ): Promise<{ success: boolean; review?: ProductReview; error?: string }> {
    try {
      const formData = new FormData();
      formData.append('rating', reviewData.rating.toString());
      formData.append('title', reviewData.title);
      formData.append('comment', reviewData.comment);
      
      // Add images if provided
      if (reviewData.images) {
        reviewData.images.forEach((image, index) => {
          formData.append(`images`, image);
        });
      }

      const response = await fetch(`/api/products/${productId}/reviews`, {
        method: 'POST',
        body: formData, // Using FormData for file uploads
      });

      if (!response.ok) {
        const errorData = await response.json();
        return { success: false, error: errorData.error || 'Failed to submit review' };
      }

      const review = await response.json();
      return { success: true, review };
    } catch (error) {
      console.error('Submit review error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to submit review',
      };
    }
  }

  /**
   * Update an existing review
   */
  static async updateReview(
    reviewId: string,
    reviewData: Partial<ReviewFormData>
  ): Promise<{ success: boolean; review?: ProductReview; error?: string }> {
    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reviewData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return { success: false, error: errorData.error || 'Failed to update review' };
      }

      const review = await response.json();
      return { success: true, review };
    } catch (error) {
      console.error('Update review error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update review',
      };
    }
  }

  /**
   * Delete a review
   */
  static async deleteReview(reviewId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        return { success: false, error: errorData.error || 'Failed to delete review' };
      }

      return { success: true };
    } catch (error) {
      console.error('Delete review error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete review',
      };
    }
  }

  /**
   * Vote on review helpfulness
   */
  static async voteOnReview(
    reviewId: string,
    helpful: boolean
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`/api/reviews/${reviewId}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ helpful }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return { success: false, error: errorData.error || 'Failed to vote on review' };
      }

      return { success: true };
    } catch (error) {
      console.error('Vote on review error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to vote on review',
      };
    }
  }

  /**
   * Get user's reviews
   */
  static async getUserReviews(userId: string): Promise<ProductReview[]> {
    try {
      const response = await fetch(`/api/users/${userId}/reviews`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch user reviews');
      }

      return await response.json();
    } catch (error) {
      console.error('Get user reviews error:', error);
      return [];
    }
  }

  /**
   * Check if user can review product (must have purchased and not already reviewed)
   */
  static async canUserReviewProduct(productId: string): Promise<{
    canReview: boolean;
    reason?: string;
    hasExistingReview?: boolean;
    hasPurchased?: boolean;
  }> {
    try {
      const response = await fetch(`/api/products/${productId}/can-review`);
      
      if (!response.ok) {
        throw new Error('Failed to check review eligibility');
      }

      return await response.json();
    } catch (error) {
      console.error('Check review eligibility error:', error);
      return { canReview: false, reason: 'Unable to verify review eligibility' };
    }
  }

  /**
   * Format rating for display
   */
  static formatRating(rating: number): string {
    return rating.toFixed(1);
  }

  /**
   * Get star display array
   */
  static getStarArray(rating: number): { filled: boolean; half: boolean }[] {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push({ filled: true, half: false });
      } else if (i === fullStars && hasHalfStar) {
        stars.push({ filled: false, half: true });
      } else {
        stars.push({ filled: false, half: false });
      }
    }

    return stars;
  }

  /**
   * Calculate review statistics
   */
  static calculateStats(reviews: ProductReview[]): ReviewStats {
    const totalReviews = reviews.length;
    
    if (totalReviews === 0) {
      return {
        totalReviews: 0,
        averageRating: 0,
        ratingBreakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
        verifiedPurchaseCount: 0,
      };
    }

    const ratingBreakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let totalRating = 0;
    let verifiedPurchaseCount = 0;

    reviews.forEach(review => {
      totalRating += review.rating;
      ratingBreakdown[review.rating as keyof typeof ratingBreakdown]++;
      if (review.isVerifiedPurchase) {
        verifiedPurchaseCount++;
      }
    });

    return {
      totalReviews,
      averageRating: totalRating / totalReviews,
      ratingBreakdown,
      verifiedPurchaseCount,
    };
  }

  /**
   * Get review summary text
   */
  static getReviewSummary(stats: ReviewStats): string {
    if (stats.totalReviews === 0) {
      return 'No reviews yet';
    }

    const rating = this.formatRating(stats.averageRating);
    const count = stats.totalReviews;
    const verified = stats.verifiedPurchaseCount;
    
    return `${rating} out of 5 stars (${count} ${count === 1 ? 'review' : 'reviews'}${verified > 0 ? `, ${verified} verified` : ''})`;
  }

  /**
   * Sort reviews
   */
  static sortReviews(reviews: ProductReview[], sortBy: ReviewFilters['sortBy'] = 'newest'): ProductReview[] {
    const sortedReviews = [...reviews];
    
    switch (sortBy) {
      case 'newest':
        return sortedReviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      case 'oldest':
        return sortedReviews.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      case 'highest_rating':
        return sortedReviews.sort((a, b) => b.rating - a.rating);
      case 'lowest_rating':
        return sortedReviews.sort((a, b) => a.rating - b.rating);
      case 'most_helpful':
        return sortedReviews.sort((a, b) => {
          const aHelpful = a.totalVotes > 0 ? a.helpfulVotes / a.totalVotes : 0;
          const bHelpful = b.totalVotes > 0 ? b.helpfulVotes / b.totalVotes : 0;
          return bHelpful - aHelpful;
        });
      default:
        return sortedReviews;
    }
  }

  /**
   * Filter reviews by rating
   */
  static filterReviewsByRating(reviews: ProductReview[], rating: number): ProductReview[] {
    return reviews.filter(review => review.rating === rating);
  }

  /**
   * Filter verified purchase reviews only
   */
  static filterVerifiedReviews(reviews: ProductReview[]): ProductReview[] {
    return reviews.filter(review => review.isVerifiedPurchase);
  }
}