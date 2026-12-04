import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/ui/SafeImage';
import { EmptyState } from '../components/ui/EmptyState';
import { formatPrice } from '../utils/format';

export const WishlistPage: React.FC = () => {
  const { wishlist, products, toggleWishlist, moveWishlistToCart, settings } = useApp();

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#54264F]/10 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold">
            Saved Creations
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#28232A] mt-1">
            Your Wishlist ({savedProducts.length})
          </h1>
        </div>
        <Link to="/shop" className="text-sm font-medium text-[#54264F] hover:underline">
          Explore More Handmade Pieces →
        </Link>
      </div>

      {savedProducts.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is waiting for your favourites"
          description="Tap the heart icon on any handmade creation to save it for later or move it directly to your shopping bag."
          actionLabel="Discover Creations"
          actionTo="/shop"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {savedProducts.map((product) => (
            <div
              key={product.id}
              className="rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 overflow-hidden flex flex-col editorial-card"
            >
              <Link to={`/product/${product.slug}`} className="aspect-[4/5] bg-[#FAF1E6] block">
                <SafeImage
                  src={product.images[0]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </Link>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#783D72] font-medium">
                    {product.category}
                  </p>
                  <Link
                    to={`/product/${product.slug}`}
                    className="font-serif text-lg text-[#28232A] hover:text-[#54264F] block mt-1"
                  >
                    {product.name}
                  </Link>
                  <p className="text-xs text-[#5C535F] mt-0.5">By {product.creatorName}</p>
                  <p className="text-base font-semibold text-[#54264F] mt-2">
                    {formatPrice(product.salePrice ?? product.price, settings.currencySymbol)}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[#54264F]/10">
                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={() => moveWishlistToCart(product.id)}
                    className="flex-1 py-2.5 px-3 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold hover:bg-[#783D72] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-[#5C535F]"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Move to Bag</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id, product.name)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="p-2.5 rounded-full bg-[#FAF1E6] text-[#9E2A45] hover:bg-[#F5DDE6] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
