import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CACHE_CONFIG } from '@/lib/constants';
import { apiClient, shouldRetry, getRetryDelay } from '@/lib/api-client';
import { ReviewService } from '@/lib/reviews';
import type { ProductReview, ReviewStats, ReviewFilters, ReviewFormData } from '@/lib/reviews';

interface ReviewsResponse {
  reviews: ProductReview[];
  stats: ReviewStats;
  totalPages: number;
  currentPage: number;
}

export const useProductReviews = (productId: string, filters?: ReviewFilters) => {
  return useQuery({
    queryKey: ['product-reviews', productId, filters],
    queryFn: async (): Promise<ReviewsResponse> => {
      return ReviewService.getProductReviews(productId, filters);
    },
    staleTime: CACHE_CONFIG.DEFAULT_TTL * 1000, // 5 minutes
    gcTime: CACHE_CONFIG.DEFAULT_TTL * 2 * 1000,
    retry: (failureCount, error) => shouldRetry(error, failureCount),
    retryDelay: getRetryDelay,
    enabled: !!productId,
  });
};

export const useCanUserReview = (productId: string) => {
  return useQuery({
    queryKey: ['can-review', productId],
    queryFn: async () => {
      return ReviewService.canUserReviewProduct(productId);
    },
    staleTime: CACHE_CONFIG.DEFAULT_TTL * 1000,
    gcTime: CACHE_CONFIG.DEFAULT_TTL * 2 * 1000,
    retry: (failureCount, error) => shouldRetry(error, failureCount),
    retryDelay: getRetryDelay,
    enabled: !!productId,
  });
};

export const useSubmitReview = (productId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reviewData: ReviewFormData) => {
      const result = await ReviewService.submitReview(productId, reviewData);
      if (!result.success) {
        throw new Error(result.error || 'Failed to submit review');
      }
      return result.review;
    },
    onSuccess: () => {
      // Invalidate reviews queries to refetch with new review
      queryClient.invalidateQueries({ queryKey: ['product-reviews', productId] });
      // Also invalidate the can-review query since user now can't review again
      queryClient.invalidateQueries({ queryKey: ['can-review', productId] });
    },
  });
};

export const useUpdateReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ reviewId, reviewData }: { 
      reviewId: string; 
      reviewData: Partial<ReviewFormData> 
    }) => {
      const result = await ReviewService.updateReview(reviewId, reviewData);
      if (!result.success) {
        throw new Error(result.error || 'Failed to update review');
      }
      return result.review;
    },
    onSuccess: (review) => {
      // Invalidate reviews queries for the product this review belongs to
      queryClient.invalidateQueries({ 
        queryKey: ['product-reviews', review?.productId] 
      });
    },
  });
};

export const useDeleteReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ reviewId, productId }: { 
      reviewId: string; 
      productId: string 
    }) => {
      const result = await ReviewService.deleteReview(reviewId);
      if (!result.success) {
        throw new Error(result.error || 'Failed to delete review');
      }
      return { reviewId, productId };
    },
    onSuccess: ({ productId }) => {
      // Invalidate reviews queries
      queryClient.invalidateQueries({ 
        queryKey: ['product-reviews', productId] 
      });
      // Allow user to review again
      queryClient.invalidateQueries({ 
        queryKey: ['can-review', productId] 
      });
    },
  });
};

export const useVoteOnReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ reviewId, helpful, productId }: { 
      reviewId: string; 
      helpful: boolean;
      productId: string;
    }) => {
      const result = await ReviewService.voteOnReview(reviewId, helpful);
      if (!result.success) {
        throw new Error(result.error || 'Failed to vote on review');
      }
      return { reviewId, helpful, productId };
    },
    onSuccess: ({ productId }) => {
      // Invalidate reviews to show updated vote counts
      queryClient.invalidateQueries({ 
        queryKey: ['product-reviews', productId] 
      });
    },
  });
};

export const useUserReviews = (userId: string) => {
  return useQuery({
    queryKey: ['user-reviews', userId],
    queryFn: async (): Promise<ProductReview[]> => {
      return ReviewService.getUserReviews(userId);
    },
    staleTime: CACHE_CONFIG.DEFAULT_TTL * 1000,
    gcTime: CACHE_CONFIG.DEFAULT_TTL * 2 * 1000,
    retry: (failureCount, error) => shouldRetry(error, failureCount),
    retryDelay: getRetryDelay,
    enabled: !!userId,
  });
};