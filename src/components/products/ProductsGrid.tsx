import React, { memo } from 'react';
import ProductCard from './ProductCard';
import type { Product, Category } from '@/services/aws-database';

interface ProductsGridProps {
  products: Product[];
  categories: Category[];
  onAddToCart: (product: Product) => Promise<void>;
}

const ProductsGrid = memo(({ products, categories, onAddToCart }: ProductsGridProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          categories={categories}
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  );
});

ProductsGrid.displayName = 'ProductsGrid';

export default ProductsGrid;