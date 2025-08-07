'use client';

import { useState, useEffect, useRef } from 'react';
import { ShoppingBag } from 'lucide-react';

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: React.ReactNode;
  placeholder?: string;
}

export default function LazyImage({ 
  src, 
  alt, 
  className = "", 
  fallbackIcon,
  placeholder = "bg-gray-100"
}: LazyImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const placeholderRef = useRef<HTMLDivElement>(null);

  // Intersection Observer for lazy loading
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.1,
        rootMargin: '50px',
      }
    );

    const currentRef = placeholderRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, []);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = () => {
    setHasError(true);
    setIsLoaded(true);
  };

  return (
    <div className={`relative overflow-hidden ${className}`} ref={placeholderRef}>
      {/* Placeholder */}
      {!isLoaded && (
        <div 
          className={`absolute inset-0 ${placeholder} flex items-center justify-center animate-pulse`}
        >
          {fallbackIcon || <ShoppingBag className="h-8 w-8 text-gray-400" />}
        </div>
      )}

      {/* Error state */}
      {hasError && (
        <div 
          className={`absolute inset-0 ${placeholder} flex items-center justify-center`}
        >
          {fallbackIcon || <ShoppingBag className="h-8 w-8 text-gray-400" />}
        </div>
      )}

      {/* Actual image */}
      {isInView && !hasError && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={handleLoad}
          onError={handleError}
          loading="lazy"
          decoding="async"
        />
      )}
    </div>
  );
}