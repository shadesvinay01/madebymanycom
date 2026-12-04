import React from 'react';
import type { Product } from '../../types';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  columnsClass?: string;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  columnsClass = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
}) => {
  return (
    <div className={`grid ${columnsClass} gap-6`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};
