import React from 'react';
import { Heart } from 'lucide-react';
import { cn } from '../../utils/format';
import { useApp } from '../../context/AppContext';

interface WishlistButtonProps {
  productId: string;
  productName?: string;
  className?: string;
  size?: 'sm' | 'md';
  showLabel?: boolean;
}

export const WishlistButton: React.FC<WishlistButtonProps> = ({
  productId,
  productName,
  className,
  size = 'md',
  showLabel = false,
}) => {
  const { wishlist, toggleWishlist } = useApp();
  const isSaved = wishlist.includes(productId);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(productId, productName);
      }}
      aria-pressed={isSaved}
      aria-label={isSaved ? `Remove ${productName || 'item'} from wishlist` : `Save ${productName || 'item'} to wishlist`}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-full transition-all duration-200 cursor-pointer',
        size === 'sm' ? 'p-2' : 'px-3 py-2',
        isSaved
          ? 'bg-[#F5DDE6] text-[#54264F] border border-[#54264F]/20'
          : 'bg-[#FFF9F3]/90 text-[#28232A] hover:bg-[#EEE5F5] hover:text-[#54264F] border border-[#54264F]/10',
        className
      )}
    >
      <Heart className={cn('w-4 h-4 transition-transform', isSaved && 'fill-[#54264F] scale-110')} />
      {showLabel && (
        <span className="text-xs font-medium">{isSaved ? 'Saved' : 'Save'}</span>
      )}
    </button>
  );
};
