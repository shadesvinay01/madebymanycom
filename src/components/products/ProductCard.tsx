import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, ShoppingBag, Star } from 'lucide-react';
import type { Product } from '../../types';
import { useApp } from '../../context/AppContext';
import { SafeImage } from '../ui/SafeImage';
import { WishlistButton } from '../ui/WishlistButton';
import { Modal } from '../ui/Modal';
import { formatPrice } from '../../utils/format';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, settings } = useApp();
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants[0]?.id || ''
  );

  const effectivePrice = product.salePrice ?? product.price;
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const badgeTone =
    product.badge === 'Pride Edit'
      ? 'bg-[#FFF9F3]/95 text-[#54264F] border border-[#54264F]/20'
      : product.badge === 'Best Seller'
        ? 'bg-[#54264F] text-[#FFF9F3]'
        : product.badge === 'New Arrival'
          ? 'bg-[#A9B9A1] text-[#28232A]'
          : 'bg-[#EEE5F5]/95 text-[#54264F]';

  return (
    <>
      <article className="group flex flex-col bg-[#FFF9F3] rounded-2xl border border-[#54264F]/10 overflow-hidden editorial-card">
        <div className="relative aspect-[4/5] bg-[#FAF1E6] overflow-hidden">
          <Link to={`/product/${product.slug}`} className="block w-full h-full">
            <SafeImage
              src={product.images[0]}
              alt={product.name}
              fallbackLabel={product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </Link>

          {/* Top Left Badge */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
            {product.badge && (
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium tracking-wide shadow-xs ${badgeTone}`}
              >
                {product.badge}
              </span>
            )}
            {isLowStock && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-[#F5DDE6] text-[#54264F]">
                Only {product.stock} left
              </span>
            )}
            {isOutOfStock && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-[#28232A] text-[#FFF9F3]">
                Sold Out
              </span>
            )}
          </div>

          {/* Top Right Wishlist */}
          <div className="absolute top-3 right-3">
            <WishlistButton productId={product.id} productName={product.name} size="sm" />
          </div>

          {/* Hover Action Bar */}
          <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 opacity-100 lg:opacity-0 lg:translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => addToCart(product.id, 1, product.variants[0]?.id)}
              className="flex-1 py-2.5 px-3 rounded-full bg-[#54264F]/95 hover:bg-[#54264F] disabled:bg-[#5C535F] text-[#FFF9F3] text-xs font-medium inline-flex items-center justify-center gap-1.5 shadow-md backdrop-blur-xs cursor-pointer disabled:cursor-not-allowed"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{isOutOfStock ? 'Unavailable' : 'Add to Bag'}</span>
            </button>
            <button
              type="button"
              onClick={() => setQuickViewOpen(true)}
              aria-label={`Quick view ${product.name}`}
              className="p-2.5 rounded-full bg-[#FFF9F3]/95 hover:bg-[#EEE5F5] text-[#54264F] shadow-md backdrop-blur-xs cursor-pointer"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Details */}
        <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
          <div>
            <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider text-[#783D72] font-medium">
              <span className="truncate">{product.category}</span>
              <span className="inline-flex items-center gap-1 text-[#28232A] shrink-0">
                <Star className="w-3 h-3 fill-[#54264F] text-[#54264F]" />
                {product.rating.toFixed(1)}
                <span className="text-[#5C535F]">({product.reviewCount})</span>
              </span>
            </div>

            <Link to={`/product/${product.slug}`} className="block mt-1">
              <h3 className="font-serif text-lg text-[#28232A] group-hover:text-[#54264F] transition-colors leading-snug line-clamp-2">
                {product.name}
              </h3>
            </Link>

            <p className="text-xs text-[#5C535F] mt-1">
              By <span className="text-[#28232A] font-medium">{product.creatorName}</span>
            </p>
          </div>

          <div className="flex items-baseline justify-between pt-2 border-t border-[#54264F]/10">
            <div className="flex items-baseline gap-2">
              <span className="text-base font-semibold text-[#54264F]">
                {formatPrice(effectivePrice, settings.currencySymbol)}
              </span>
              {product.salePrice && (
                <span className="text-xs text-[#5C535F] line-through">
                  {formatPrice(product.price, settings.currencySymbol)}
                </span>
              )}
            </div>

            {product.variants.length > 1 && (
              <span className="text-[11px] text-[#5C535F]">
                {product.variants.length} options
              </span>
            )}
          </div>
        </div>
      </article>

      {/* Quick View Modal */}
      <Modal
        isOpen={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
        maxWidthClass="max-w-3xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div className="aspect-[4/5] rounded-xl overflow-hidden bg-[#FAF1E6]">
            <SafeImage
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-xs uppercase tracking-widest text-[#783D72] font-semibold">
                {product.category}
              </span>
              <h3 className="font-serif text-2xl text-[#28232A] mt-1">{product.name}</h3>
              <p className="text-sm text-[#5C535F] mt-1">
                Handcrafted by{' '}
                <span className="text-[#54264F] font-medium">{product.creatorName}</span>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xl font-semibold text-[#54264F]">
                {formatPrice(effectivePrice, settings.currencySymbol)}
              </span>
              {product.salePrice && (
                <span className="text-sm text-[#5C535F] line-through">
                  {formatPrice(product.price, settings.currencySymbol)}
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-[#FAF1E6]">
                <Star className="w-3.5 h-3.5 fill-[#54264F] text-[#54264F]" />
                {product.rating.toFixed(1)} ({product.reviewCount} sample reviews)
              </span>
            </div>

            <p className="text-sm text-[#5C535F] leading-relaxed">{product.description}</p>

            {product.variants.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#28232A]">
                  Select Option
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      disabled={v.stock <= 0}
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer disabled:opacity-40 ${
                        selectedVariantId === v.id
                          ? 'bg-[#54264F] text-[#FFF9F3] border-[#54264F]'
                          : 'bg-[#FAF1E6] text-[#28232A] border-[#54264F]/20 hover:border-[#54264F]'
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => {
                  addToCart(product.id, 1, selectedVariantId);
                  setQuickViewOpen(false);
                }}
                className="flex-1 py-3 px-5 rounded-full bg-[#54264F] text-[#FFF9F3] text-sm font-medium hover:bg-[#783D72] transition-colors cursor-pointer disabled:bg-[#5C535F]"
              >
                Add to Shopping Bag
              </button>
              <Link
                to={`/product/${product.slug}`}
                onClick={() => setQuickViewOpen(false)}
                className="py-3 px-5 rounded-full border border-[#54264F]/30 text-[#54264F] text-sm font-medium text-center hover:bg-[#EEE5F5] transition-colors"
              >
                Full Details
              </Link>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};
