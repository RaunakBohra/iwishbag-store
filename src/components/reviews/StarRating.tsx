import React from 'react';
import { Star, StarHalf } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
  className?: string;
}

export default function StarRating({
  rating,
  maxRating = 5,
  size = 'md',
  interactive = false,
  onRatingChange,
  className = ''
}: StarRatingProps) {
  const sizeClasses = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  const getStars = () => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 1; i <= maxRating; i++) {
      const isFilled = i <= fullStars;
      const isHalf = i === fullStars + 1 && hasHalfStar;
      
      stars.push(
        <button
          key={i}
          type="button"
          className={`${sizeClasses[size]} ${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'} ${className}`}
          onClick={() => interactive && onRatingChange && onRatingChange(i)}
          disabled={!interactive}
        >
          {isFilled ? (
            <Star className="fill-yellow-400 text-yellow-400" />
          ) : isHalf ? (
            <StarHalf className="fill-yellow-400 text-yellow-400" />
          ) : (
            <Star className="text-gray-300" />
          )}
        </button>
      );
    }

    return stars;
  };

  return (
    <div className={`flex items-center space-x-0.5 ${className}`}>
      {getStars()}
    </div>
  );
}