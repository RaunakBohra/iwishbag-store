import React, { memo } from 'react';
import { Button } from '@/components/ui/button';
import type { Category } from '@/services/aws-database';

interface CategoryFilterProps {
  categories: Category[];
  selectedCategory: string;
  onCategoryChange: (categorySlug: string) => void;
}

const CategoryFilter = memo(({ categories, selectedCategory, onCategoryChange }: CategoryFilterProps) => {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 justify-center flex-wrap">
      <Button
        variant={selectedCategory === 'all' ? "default" : "outline"}
        size="sm"
        className="whitespace-nowrap"
        onClick={() => onCategoryChange('all')}
      >
        All
      </Button>
      {categories.map((category) => (
        <Button
          key={category.id}
          variant={selectedCategory === category.slug ? "default" : "outline"}
          size="sm"
          className="whitespace-nowrap"
          onClick={() => onCategoryChange(category.slug)}
        >
          {category.name}
        </Button>
      ))}
    </div>
  );
});

CategoryFilter.displayName = 'CategoryFilter';

export default CategoryFilter;