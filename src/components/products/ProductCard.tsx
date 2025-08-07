import React, { memo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ShoppingBag, Star } from 'lucide-react';
import type { Product, Category } from '@/services/aws-database';

interface ProductCardProps {
  product: Product;
  categories: Category[];
  onAddToCart: (product: Product) => Promise<void>;
}

const ProductCard = memo(({ product, categories, onAddToCart }: ProductCardProps) => {
  return (
    <Card className="cursor-pointer hover:shadow-lg transition-shadow group">
      <CardContent className="p-0">
        <Link href={`/products/${product.id}/`}>
          <div className="aspect-square relative mb-4">
            {product.images && product.images[0] ? (
              <img 
                src={product.images[0]} 
                alt={product.name}
                className="w-full h-full object-cover rounded-t-lg"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full bg-gray-100 dark:bg-gray-800 rounded-t-lg flex items-center justify-center">
                <ShoppingBag className="h-16 w-16 text-gray-400" />
              </div>
            )}
            {product.comparePrice && product.comparePrice > product.price && (
              <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 text-xs rounded">
                Save ${(product.comparePrice - product.price).toFixed(2)}
              </div>
            )}
            {product.quantity <= 0 && (
              <div className="absolute inset-0 bg-black/50 rounded-t-lg flex items-center justify-center">
                <span className="text-white font-medium">Out of Stock</span>
              </div>
            )}
          </div>
        </Link>
        <div className="p-4">
          <div className="mb-2">
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
              {categories.find(cat => cat.id === product.categoryId)?.name || 'Unknown'}
            </span>
          </div>
          <Link href={`/products/${product.id}/`}>
            <h3 className="font-semibold mb-2 line-clamp-2 group-hover:text-primary cursor-pointer">
              {product.name}
            </h3>
          </Link>
          <div className="flex items-center mb-3">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm text-muted-foreground ml-1">
              4.8 (124 reviews)
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-lg">${product.price}</span>
              {product.comparePrice && product.comparePrice > product.price && (
                <span className="text-sm text-muted-foreground line-through">
                  ${product.comparePrice}
                </span>
              )}
            </div>
            <Button 
              size="sm" 
              disabled={product.quantity <= 0}
              onClick={() => onAddToCart(product)}
            >
              {product.quantity > 0 ? "Add to Cart" : "Out of Stock"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

ProductCard.displayName = 'ProductCard';

export default ProductCard;