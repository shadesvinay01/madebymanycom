import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Star,
  Minus,
  Plus,
  ShoppingBag,
  Share2,
  Truck,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProductGallery } from '../components/products/ProductGallery';
import { WishlistButton } from '../components/ui/WishlistButton';
import { SafeImage } from '../components/ui/SafeImage';
import { ProductGrid } from '../components/products/ProductGrid';
import { EmptyState } from '../components/ui/EmptyState';
import { formatPrice, formatDate } from '../utils/format';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    products,
    creators,
    reviews,
    addToCart,
    trackProductView,
    addProductReview,
    showToast,
    settings,
  } = useApp();

  const product = products.find((p) => p.slug === slug);
  const creator = creators.find((c) => c.id === product?.creatorId);

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [openAccordion, setOpenAccordion] = useState<'story' | 'specs' | 'shipping'>('story');

  // Review form state
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');

  useEffect(() => {
    if (!product) return;
    trackProductView(product.id);
    const firstAvailable = product.variants.find((v) => v.stock > 0) || product.variants[0];
    setSelectedVariantId(firstAvailable?.id || '');
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product?.id, trackProductView]);

  const activeVariant = useMemo(
    () => product?.variants.find((v) => v.id === selectedVariantId) || product?.variants[0],
    [product, selectedVariantId]
  );

  const availableStock = activeVariant ? activeVariant.stock : product?.stock ?? 0;

  const productReviews = useMemo(
    () => (product ? reviews.filter((r) => r.productId === product.id) : []),
    [reviews, product]
  );

  const moreFromCreator = useMemo(
    () =>
      product
        ? products
            .filter(
              (p) => p.status === 'approved' && p.creatorId === product.creatorId && p.id !== product.id
            )
            .slice(0, 4)
        : [],
    [products, product]
  );

  const relatedProducts = useMemo(
    () =>
      product
        ? products
            .filter(
              (p) =>
                p.status === 'approved' &&
                p.id !== product.id &&
                p.creatorId !== product.creatorId &&
                p.category === product.category
            )
            .slice(0, 4)
        : [],
    [products, product]
  );

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          icon={Sparkles}
          title="Creation not found"
          description="We could not locate this handmade item. It may have been removed in the demo catalogue."
          actionLabel="Browse Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const basePrice = product.salePrice ?? product.price;
  const displayPrice = Math.max(0, basePrice + (activeVariant?.priceDelta ?? 0));

  const handleAddToCart = () => {
    if (availableStock <= 0 || quantity < 1 || quantity > availableStock) {
      showToast({ type: 'error', title: 'Invalid quantity or out of stock' });
      return;
    }
    addToCart(product.id, quantity, activeVariant?.id);
  };

  const handleBuyNow = () => {
    if (availableStock <= 0 || quantity < 1 || quantity > availableStock) return;
    const ok = addToCart(product.id, quantity, activeVariant?.id);
    if (ok) navigate('/checkout');
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast({ type: 'success', title: 'Link copied', description: 'Ready to share with a friend.' });
    } catch {
      showToast({ type: 'info', title: 'Share URL ready', description: shareUrl });
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewComment.trim().length < 6) {
      showToast({ type: 'error', title: 'Please write a short review (6+ characters).' });
      return;
    }
    addProductReview({
      productId: product.id,
      productName: product.name,
      rating: reviewRating,
      comment: reviewComment,
    });
    setReviewComment('');
    setReviewRating(5);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#5C535F] mb-8 flex flex-wrap items-center gap-2">
        <Link to="/" className="hover:text-[#54264F]">
          Home
        </Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[#54264F]">
          Shop
        </Link>
        <span>/</span>
        <Link
          to={`/shop?category=${encodeURIComponent(product.category)}`}
          className="hover:text-[#54264F]"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-[#54264F] font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-6">
          <ProductGallery images={product.images} productName={product.name} />
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#EEE5F5] text-[#54264F] text-xs font-medium">
                {product.category}
              </span>
              {product.badge && (
                <span className="px-3 py-1 rounded-full bg-[#F5DDE6] text-[#54264F] text-xs font-medium">
                  {product.badge}
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-xs text-[#28232A] ml-auto">
                <Star className="w-4 h-4 fill-[#54264F] text-[#54264F]" />
                <strong>{product.rating.toFixed(1)}</strong>
                <span className="text-[#5C535F]">({product.reviewCount} sample reviews)</span>
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl text-[#28232A] leading-tight">
              {product.name}
            </h1>

            {creator && (
              <p className="text-sm text-[#5C535F]">
                Handmade by{' '}
                <Link
                  to={`/creators/${creator.slug}`}
                  className="text-[#54264F] font-semibold underline underline-offset-4 hover:text-[#783D72]"
                >
                  {creator.shopName}
                </Link>
              </p>
            )}
          </div>

          {/* Price & Stock */}
          <div className="flex flex-wrap items-baseline gap-3 pb-4 border-b border-[#54264F]/10">
            <span className="font-serif text-3xl text-[#54264F]">
              {formatPrice(displayPrice, settings.currencySymbol)}
            </span>
            {product.salePrice && (
              <span className="text-base text-[#5C535F] line-through">
                {formatPrice(product.price, settings.currencySymbol)}
              </span>
            )}
            <span
              className={`ml-auto text-xs font-medium px-3 py-1 rounded-full ${
                availableStock > 5
                  ? 'bg-[#A9B9A1]/25 text-[#28232A]'
                  : availableStock > 0
                    ? 'bg-[#F5DDE6] text-[#54264F]'
                    : 'bg-[#28232A] text-[#FFF9F3]'
              }`}
            >
              {availableStock > 5
                ? `In Stock (${availableStock} available)`
                : availableStock > 0
                  ? `Low Stock — Only ${availableStock} left`
                  : 'Currently Out of Stock'}
            </span>
          </div>

          <p className="text-base text-[#5C535F] leading-relaxed">{product.description}</p>

          {/* Variants */}
          {product.variants.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-widest font-semibold text-[#28232A]">
                  Variant / Edition
                </span>
                {activeVariant && (
                  <span className="text-xs text-[#5C535F]">{activeVariant.label}</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v) => {
                  const isSelected = v.id === activeVariant?.id;
                  const disabled = v.stock <= 0;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        setSelectedVariantId(v.id);
                        setQuantity(1);
                      }}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        isSelected
                          ? 'bg-[#54264F] text-[#FFF9F3] border-[#54264F]'
                          : 'bg-[#FAF1E6] text-[#28232A] border-[#54264F]/20 hover:border-[#54264F]'
                      }`}
                    >
                      {v.colorHex && (
                        <span
                          className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: v.colorHex }}
                          aria-hidden="true"
                        />
                      )}
                      <span>{v.label}</span>
                      {disabled && <span>(Sold out)</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-[#54264F]/25 bg-[#FAF1E6]">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-3 text-[#54264F] hover:bg-[#EEE5F5] rounded-l-full disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-semibold min-w-[40px] text-center">
                  {availableStock === 0 ? 0 : quantity}
                </span>
                <button
                  type="button"
                  disabled={quantity >= availableStock}
                  onClick={() => setQuantity((q) => Math.min(availableStock, q + 1))}
                  aria-label="Increase quantity"
                  className="p-3 text-[#54264F] hover:bg-[#EEE5F5] rounded-r-full disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={availableStock <= 0}
                onClick={handleAddToCart}
                className="flex-1 min-w-[180px] py-3.5 px-6 rounded-full bg-[#54264F] text-[#FFF9F3] text-sm font-semibold hover:bg-[#783D72] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:bg-[#5C535F] disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{availableStock <= 0 ? 'Out of Stock' : 'Add to Shopping Bag'}</span>
              </button>

              <WishlistButton productId={product.id} productName={product.name} showLabel />

              <button
                type="button"
                onClick={handleShare}
                aria-label="Share product"
                className="p-3 rounded-full bg-[#FAF1E6] border border-[#54264F]/15 text-[#54264F] hover:bg-[#EEE5F5] cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={availableStock <= 0}
              onClick={handleBuyNow}
              className="w-full py-3.5 rounded-full border border-[#54264F] text-[#54264F] text-sm font-semibold hover:bg-[#EEE5F5] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Buy Now (Simulated Demo Checkout)
            </button>
          </div>

          {/* Delivery & Trust Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-[#FAF1E6] border border-[#54264F]/10 text-xs">
            <div className="flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-[#54264F] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#28232A]">Estimated Delivery</p>
                <p className="text-[#5C535F] mt-0.5">{product.deliveryEstimate}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <RotateCcw className="w-4 h-4 text-[#54264F] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#28232A]">Thoughtful Returns</p>
                <p className="text-[#5C535F] mt-0.5">7-day damaged/incorrect item guarantee</p>
              </div>
            </div>
          </div>

          {/* Accordions: Handmade Story / Specifications / Shipping */}
          <div className="divide-y divide-[#54264F]/10 border-y border-[#54264F]/10">
            {[
              {
                key: 'story' as const,
                title: 'The Handmade Story',
                content: (
                  <p className="text-sm text-[#5C535F] leading-relaxed">{product.handmadeStory}</p>
                ),
              },
              {
                key: 'specs' as const,
                title: 'Craft Specifications & Care',
                content: (
                  <dl className="space-y-2 text-sm">
                    {product.specifications.map((s) => (
                      <div key={s.label} className="flex justify-between gap-4">
                        <dt className="text-[#5C535F]">{s.label}</dt>
                        <dd className="text-[#28232A] font-medium text-right">{s.value}</dd>
                      </div>
                    ))}
                  </dl>
                ),
              },
              {
                key: 'shipping' as const,
                title: 'Shipping & Packaging',
                content: (
                  <p className="text-sm text-[#5C535F] leading-relaxed">
                    Dispatched directly from {creator?.shopName || 'the maker’s studio'} in
                    plastic-free recycled kraft boxes. Standard demo shipping is complimentary on
                    orders above ₹{settings.freeShippingThreshold.toLocaleString('en-IN')}.
                  </p>
                ),
              },
            ].map((section) => {
              const isOpen = openAccordion === section.key;
              return (
                <div key={section.key}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenAccordion(section.key)}
                    className="w-full py-4 flex items-center justify-between text-left font-medium text-sm text-[#28232A] cursor-pointer"
                  >
                    <span>{section.title}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#54264F] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && <div className="pb-4">{section.content}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* PROMINENT "MADE BY" CREATOR SPOTLIGHT */}
      {creator && (
        <section className="mt-16 rounded-3xl bg-[#EEE5F5]/65 border border-[#54264F]/15 p-6 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-4 lg:col-span-3">
              <div className="aspect-square rounded-2xl overflow-hidden border border-[#54264F]/15 bg-[#FFF9F3]">
                <SafeImage
                  src={creator.avatar}
                  alt={creator.shopName}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="md:col-span-8 lg:col-span-9 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold">
                  Made By
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFF9F3] text-[11px] font-medium text-[#54264F]">
                  {creator.speciality}
                </span>
                {creator.shareLocationPublicly && creator.location && (
                  <span className="text-xs text-[#5C535F]">· {creator.location}</span>
                )}
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#28232A]">
                {creator.shopName}{' '}
                <span className="text-base font-sans font-normal text-[#5C535F]">
                  ({creator.name})
                </span>
              </h2>
              <p className="text-sm sm:text-base text-[#5C535F] leading-relaxed max-w-3xl">
                {creator.story}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to={`/creators/${creator.slug}`}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold hover:bg-[#783D72] transition-colors"
                >
                  <span>Visit Creator Storefront</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to={`/shop?creator=${encodeURIComponent(creator.id)}`}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#54264F]/30 text-[#54264F] text-xs font-semibold hover:bg-[#FFF9F3] transition-colors"
                >
                  <span>Shop All by {creator.shopName}</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CUSTOMER REVIEWS */}
      <section className="mt-16 pt-12 border-t border-[#54264F]/10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold">
              Sample Demonstration Reviews
            </p>
            <h2 className="font-serif text-3xl text-[#28232A] mt-1">Community Reflections</h2>
            <p className="text-sm text-[#5C535F] mt-1">
              Rated {product.rating.toFixed(1)} out of 5 across {product.reviewCount} demo reviews.
            </p>
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="p-6 rounded-2xl bg-[#FAF1E6] border border-[#54264F]/10 space-y-4"
          >
            <h3 className="font-serif text-lg text-[#28232A]">Add a Sample Review</h3>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= reviewRating ? 'fill-[#54264F] text-[#54264F]' : 'text-[#5C535F]/35'
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share what you love about this handmade piece..."
              className="w-full px-4 py-3 rounded-xl bg-[#FFF9F3] border border-[#54264F]/20 text-sm focus:border-[#54264F] focus:outline-none"
            />
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold hover:bg-[#783D72] transition-colors cursor-pointer"
            >
              Post Demo Review
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {productReviews.length > 0 ? (
            productReviews.map((rev) => (
              <div
                key={rev.id}
                className="p-5 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#28232A]">
                      {rev.customerName}
                    </span>
                    {rev.verifiedDemoPurchase && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#586B51] bg-[#A9B9A1]/20 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" />
                        Sample Purchase
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-[#5C535F]">{formatDate(rev.date)}</span>
                </div>
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`w-3.5 h-3.5 ${
                        idx < rev.rating ? 'fill-[#54264F] text-[#54264F]' : 'text-[#5C535F]/30'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-[#5C535F] leading-relaxed">{rev.comment}</p>
              </div>
            ))
          ) : (
            <div className="p-8 rounded-2xl bg-[#FAF1E6]/60 border border-[#54264F]/10 text-center text-sm text-[#5C535F]">
              No individual reviews for this piece yet—be the first to leave a demo review!
            </div>
          )}
        </div>
      </section>

      {/* MORE FROM THIS CREATOR */}
      {moreFromCreator.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#54264F]/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#28232A]">
              More from {creator?.shopName}
            </h2>
            {creator && (
              <Link
                to={`/creators/${creator.slug}`}
                className="text-xs font-semibold text-[#54264F] hover:underline"
              >
                View Studio →
              </Link>
            )}
          </div>
          <ProductGrid products={moreFromCreator} />
        </section>
      )}

      {/* RELATED CREATIONS */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#54264F]/10">
          <h2 className="font-serif text-2xl sm:text-3xl text-[#28232A] mb-6">
            Similar Handmade Creations
          </h2>
          <ProductGrid products={relatedProducts} />
        </section>
      )}
    </div>
  );
};
