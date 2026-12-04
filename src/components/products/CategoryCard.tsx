import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Category } from '../../types';
import { SafeImage } from '../ui/SafeImage';

interface CategoryCardProps {
  category: Category;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({ category }) => {
  return (
    <Link
      to={`/shop?category=${encodeURIComponent(category.name)}`}
      className="group relative rounded-2xl overflow-hidden aspect-[4/5] bg-[#FAF1E6] border border-[#54264F]/10 editorial-card block"
    >
      <SafeImage
        src={category.image}
        alt={category.name}
        fallbackLabel={category.name}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#28232A]/85 via-[#28232A]/25 to-transparent"
        aria-hidden="true"
      />
      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-[#FFF9F3]">
        <p className="text-[11px] uppercase tracking-widest text-[#F5DDE6] mb-1">
          {category.itemCountLabel}
        </p>
        <div className="flex items-end justify-between gap-2">
          <h3 className="font-serif text-lg sm:text-xl leading-snug">{category.name}</h3>
          <span className="p-1.5 rounded-full bg-white/15 backdrop-blur-xs group-hover:bg-[#783D72] transition-colors shrink-0">
            <ArrowRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    </Link>
  );
};
