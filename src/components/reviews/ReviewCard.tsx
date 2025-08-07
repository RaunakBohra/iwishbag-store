import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown, CheckCircle, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import StarRating from './StarRating';
import { ReviewService } from '@/lib/reviews';
import type { ProductReview } from '@/lib/reviews';

interface ReviewCardProps {
  review: ProductReview;
  onVote?: (reviewId: string, helpful: boolean) => void;
  onEdit?: (review: ProductReview) => void;
  onDelete?: (reviewId: string) => void;
  showActions?: boolean;
  isOwner?: boolean;
}

export default function ReviewCard({
  review,
  onVote,
  onEdit,
  onDelete,
  showActions = true,
  isOwner = false
}: ReviewCardProps) {
  const [voting, setVoting] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);

  const handleVote = async (helpful: boolean) => {
    if (voting || hasVoted) return;

    setVoting(true);
    try {
      const result = await ReviewService.voteOnReview(review.id, helpful);
      if (result.success) {
        setHasVoted(true);
        onVote?.(review.id, helpful);
      }
    } catch (error) {
      console.error('Vote failed:', error);
    } finally {
      setVoting(false);
    }
  };

  const helpfulPercentage = review.totalVotes > 0 
    ? Math.round((review.helpfulVotes / review.totalVotes) * 100)
    : 0;

  return (
    <Card className="mb-4">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-gray-600">
                {review.userName.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h4 className="font-medium text-gray-900">{review.userName}</h4>
                {review.isVerifiedPurchase && (
                  <div className="flex items-center text-green-600 text-xs">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Verified Purchase
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-500">
                {new Date(review.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
          </div>
          
          {isOwner && (
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" onClick={() => onEdit?.(review)}>
                Edit
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onDelete?.(review.id)}>
                Delete
              </Button>
            </div>
          )}
        </div>

        <div className="mb-3">
          <div className="flex items-center space-x-2 mb-2">
            <StarRating rating={review.rating} size="sm" />
            <span className="text-sm font-medium">{review.title}</span>
          </div>
        </div>

        <div className="mb-4">
          <p className="text-gray-700 leading-relaxed">{review.comment}</p>
        </div>

        {review.images && review.images.length > 0 && (
          <div className="mb-4">
            <div className="flex space-x-2 overflow-x-auto">
              {review.images.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`Review image ${index + 1}`}
                  className="w-20 h-20 object-cover rounded-lg flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => {
                    // TODO: Open image in modal
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {showActions && (
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleVote(true)}
                  disabled={voting || hasVoted}
                  className="flex items-center space-x-1 text-gray-600 hover:text-green-600"
                >
                  <ThumbsUp className="h-4 w-4" />
                  <span className="text-xs">Helpful ({review.helpfulVotes})</span>
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleVote(false)}
                  disabled={voting || hasVoted}
                  className="flex items-center space-x-1 text-gray-600 hover:text-red-600"
                >
                  <ThumbsDown className="h-4 w-4" />
                  <span className="text-xs">Not Helpful</span>
                </Button>
              </div>

              {review.totalVotes > 0 && (
                <span className="text-xs text-gray-500">
                  {helpfulPercentage}% found this helpful ({review.totalVotes} votes)
                </span>
              )}
            </div>

            {review.status === 'pending' && (
              <span className="text-xs text-yellow-600 bg-yellow-100 px-2 py-1 rounded">
                Pending Approval
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}