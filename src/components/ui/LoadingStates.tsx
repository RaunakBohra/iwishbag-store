import React from 'react';
import { Loader2, ShoppingBag } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

// Generic loading spinner
export const LoadingSpinner = ({ size = 'default', className = '' }: { 
  size?: 'sm' | 'default' | 'lg'; 
  className?: string; 
}) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    default: 'h-6 w-6', 
    lg: 'h-8 w-8'
  };

  return (
    <Loader2 className={`animate-spin ${sizeClasses[size]} ${className}`} />
  );
};

// Loading state for full page
export const PageLoader = ({ message = 'Loading...' }: { message?: string }) => (
  <div className="flex items-center justify-center min-h-[400px] py-12">
    <div className="text-center">
      <LoadingSpinner size="lg" className="mx-auto mb-4 text-primary" />
      <p className="text-muted-foreground">{message}</p>
    </div>
  </div>
);

// Loading state for products grid
export const ProductGridSkeleton = ({ count = 8 }: { count?: number }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
    {Array.from({ length: count }, (_, i) => (
      <Card key={i} className="overflow-hidden">
        <div className="aspect-square bg-gray-200 animate-pulse" />
        <CardContent className="p-4 space-y-3">
          <div className="h-4 bg-gray-200 rounded animate-pulse" />
          <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
          <div className="flex justify-between items-center">
            <div className="h-5 bg-gray-200 rounded animate-pulse w-20" />
            <div className="h-8 bg-gray-200 rounded animate-pulse w-24" />
          </div>
        </CardContent>
      </Card>
    ))}
  </div>
);

// Loading state for single product card
export const ProductCardSkeleton = () => (
  <Card className="overflow-hidden">
    <div className="aspect-square bg-gray-200 animate-pulse" />
    <CardContent className="p-4 space-y-3">
      <div className="h-4 bg-gray-200 rounded animate-pulse" />
      <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
      <div className="flex justify-between items-center">
        <div className="h-5 bg-gray-200 rounded animate-pulse w-20" />
        <div className="h-8 bg-gray-200 rounded animate-pulse w-24" />
      </div>
    </CardContent>
  </Card>
);

// Loading state for category filters
export const CategoryFilterSkeleton = () => (
  <div className="flex gap-2 justify-center flex-wrap">
    {Array.from({ length: 6 }, (_, i) => (
      <div
        key={i}
        className="h-8 bg-gray-200 rounded animate-pulse px-4"
        style={{ width: `${60 + Math.random() * 40}px` }}
      />
    ))}
  </div>
);

// Loading state for orders list
export const OrderListSkeleton = ({ count = 5 }: { count?: number }) => (
  <div className="space-y-4">
    {Array.from({ length: count }, (_, i) => (
      <Card key={i}>
        <CardContent className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className="space-y-2">
              <div className="h-5 bg-gray-200 rounded animate-pulse w-32" />
              <div className="h-4 bg-gray-200 rounded animate-pulse w-24" />
            </div>
            <div className="h-6 bg-gray-200 rounded animate-pulse w-20" />
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded animate-pulse w-full" />
            <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
          </div>
        </CardContent>
      </Card>
    ))}
  </div>
);

// Empty state component for when no data is found
export const EmptyState = ({ 
  icon: Icon = ShoppingBag,
  title,
  description,
  action
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) => (
  <div className="text-center py-12">
    <Icon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
    <h3 className="text-xl font-semibold mb-2">{title}</h3>
    <p className="text-muted-foreground mb-4">{description}</p>
    {action}
  </div>
);

// Error state component
export const ErrorState = ({
  title = 'Something went wrong',
  description = 'We encountered an error while loading this content.',
  retry,
  showDetails = false,
  error
}: {
  title?: string;
  description?: string;
  retry?: () => void;
  showDetails?: boolean;
  error?: Error;
}) => (
  <div className="text-center py-12">
    <div className="text-red-500 mb-4">
      <svg className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </div>
    <h3 className="text-xl font-semibold mb-2">{title}</h3>
    <p className="text-muted-foreground mb-4">{description}</p>
    {retry && (
      <button
        onClick={retry}
        className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
      >
        Try Again
      </button>
    )}
    {showDetails && error && (
      <details className="mt-4 text-left max-w-md mx-auto">
        <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-900">
          Technical Details
        </summary>
        <div className="mt-2 p-2 bg-gray-100 rounded text-xs font-mono overflow-auto max-h-40">
          <div className="text-red-600 font-semibold mb-2">
            {error.name}: {error.message}
          </div>
          {error.stack && (
            <div className="text-gray-700">
              {error.stack}
            </div>
          )}
        </div>
      </details>
    )}
  </div>
);