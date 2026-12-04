import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, Tag, ArrowRight, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/ui/SafeImage';
import { EmptyState } from '../components/ui/EmptyState';
import { formatPrice } from '../utils/format';

export const CartPage: React.FC = () => {
  const {
    cartDetailed,
    cartSubtotal,
    cartDiscount,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    updateCartQuantity,
    changeCartVariant,
    removeFromCart,
    coupons,
    settings,
  } = useApp();

  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  if (cartDetailed.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Your shopping bag is currently empty"
          description="Discover small-batch ceramics, hand-poured botanical candles, jewellery, and thoughtful gifts crafted by independent creators."
          actionLabel="Explore the Collection"
          actionTo="/shop"
        />
      </div>
    );
  }

  const shippingEstimate =
    cartSubtotal >= settings.freeShippingThreshold ? 0 : settings.standardShippingFee;
  const taxable = Math.max(0, cartSubtotal - cartDiscount);
  const illustrativeTax = Math.round(taxable * 0.05);
  const finalTotal = taxable + shippingEstimate + illustrativeTax;

  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCouponCode(couponInput);
    setCouponFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setCouponInput('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#54264F]/10 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold">
            Shopping Bag
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#28232A] mt-1">
            Your Curated Bag
          </h1>
        </div>
        <Link to="/shop" className="text-sm font-medium text-[#54264F] hover:underline">
          ← Continue Shopping
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Items */}
        <div className="lg:col-span-8 space-y-5">
          {cartDetailed.map((item) => (
            <div
              key={`${item.productId}-${item.variantId || 'default'}`}
              className="flex flex-col sm:flex-row gap-5 p-5 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10"
            >
              <Link to={`/product/${item.product.slug}`} className="shrink-0">
                <SafeImage
                  src={item.product.images[0]}
                  alt={item.product.name}
                  className="w-full sm:w-28 h-44 sm:h-32 rounded-xl object-cover border border-[#54264F]/10"
                />
              </Link>

              <div className="flex-1 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      to={`/product/${item.product.slug}`}
                      className="font-serif text-xl text-[#28232A] hover:text-[#54264F]"
                    >
                      {item.product.name}
                    </Link>
                    <p className="text-xs text-[#783D72] mt-0.5">
                      Made by {item.product.creatorName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId, item.variantId)}
                    aria-label={`Remove ${item.product.name}`}
                    className="p-2 rounded-full text-[#5C535F] hover:text-[#9E2A45] hover:bg-[#F5DDE6]/50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Variant selector if multiple */}
                {item.product.variants.length > 1 ? (
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor={`var-${item.productId}-${item.variantId}`}
                      className="text-xs text-[#5C535F]"
                    >
                      Option:
                    </label>
                    <select
                      id={`var-${item.productId}-${item.variantId}`}
                      value={item.variantId}
                      onChange={(e) =>
                        changeCartVariant(item.productId, item.variantId, e.target.value)
                      }
                      className="px-3 py-1 rounded-full bg-[#FAF1E6] border border-[#54264F]/15 text-xs text-[#28232A]"
                    >
                      {item.product.variants.map((v) => (
                        <option key={v.id} value={v.id} disabled={v.stock <= 0}>
                          {v.label} {v.stock <= 0 ? '(Sold Out)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  item.variantLabel && (
                    <p className="text-xs text-[#5C535F]">Option: {item.variantLabel}</p>
                  )
                )}

                <div className="flex items-center justify-between pt-2">
                  <div className="inline-flex items-center rounded-full border border-[#54264F]/20 bg-[#FAF1E6]">
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.productId, item.quantity - 1, item.variantId)
                      }
                      aria-label="Decrease quantity"
                      className="p-2 text-[#54264F] hover:bg-[#EEE5F5] rounded-l-full cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-4 text-sm font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.productId, item.quantity + 1, item.variantId)
                      }
                      aria-label="Increase quantity"
                      className="p-2 text-[#54264F] hover:bg-[#EEE5F5] rounded-r-full cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-base font-semibold text-[#54264F]">
                      {formatPrice(item.unitPrice * item.quantity, settings.currencySymbol)}
                    </p>
                    <p className="text-[11px] text-[#5C535F]">
                      {formatPrice(item.unitPrice, settings.currencySymbol)} each
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Sidebar */}
        <aside className="lg:col-span-4 p-6 rounded-3xl bg-[#FAF1E6] border border-[#54264F]/15 space-y-5 sticky top-28">
          <h2 className="font-serif text-2xl text-[#28232A]">Order Summary</h2>

          {/* Coupon section */}
          {appliedCoupon ? (
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#EEE5F5] border border-[#54264F]/20 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#54264F]">
                <Tag className="w-3.5 h-3.5" />
                {appliedCoupon.code} (-{formatPrice(cartDiscount, settings.currencySymbol)})
              </span>
              <button
                type="button"
                onClick={removeCoupon}
                className="text-[#9E2A45] hover:underline cursor-pointer"
              >
                Remove
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <form onSubmit={handleCouponSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter demo coupon"
                  aria-label="Promo code"
                  className="flex-1 px-4 py-2.5 rounded-full bg-[#FFF9F3] border border-[#54264F]/20 text-xs focus:border-[#54264F] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold hover:bg-[#783D72] cursor-pointer"
                >
                  Apply
                </button>
              </form>
              {couponFeedback && (
                <p
                  className={`text-xs ${couponFeedback.ok ? 'text-[#586B51]' : 'text-[#9E2A45]'}`}
                >
                  {couponFeedback.text}
                </p>
              )}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {coupons
                  .filter((c) => c.active)
                  .map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        const res = applyCouponCode(c.code);
                        setCouponFeedback({ ok: res.ok, text: res.message });
                      }}
                      className="px-2.5 py-1 rounded-full bg-[#FFF9F3] border border-[#54264F]/15 text-[11px] font-medium text-[#54264F] hover:bg-[#EEE5F5] cursor-pointer"
                    >
                      Try {c.code}
                    </button>
                  ))}
              </div>
            </div>
          )}

          <div className="space-y-2.5 text-sm pt-2 border-t border-[#54264F]/10">
            <div className="flex justify-between text-[#5C535F]">
              <span>Subtotal</span>
              <span>{formatPrice(cartSubtotal, settings.currencySymbol)}</span>
            </div>
            {cartDiscount > 0 && (
              <div className="flex justify-between text-[#586B51] font-medium">
                <span>Coupon Discount</span>
                <span>-{formatPrice(cartDiscount, settings.currencySymbol)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#5C535F]">
              <span>Shipping Estimate</span>
              <span>
                {shippingEstimate === 0
                  ? 'Complimentary'
                  : formatPrice(shippingEstimate, settings.currencySymbol)}
              </span>
            </div>
            <div className="flex justify-between text-xs text-[#5C535F]">
              <span>Tax Estimate (5% Illustrative)</span>
              <span>{formatPrice(illustrativeTax, settings.currencySymbol)}</span>
            </div>
            <div className="flex justify-between font-semibold text-lg text-[#28232A] pt-3 border-t border-[#54264F]/10">
              <span>Estimated Total</span>
              <span>{formatPrice(finalTotal, settings.currencySymbol)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="w-full py-3.5 px-6 rounded-full bg-[#54264F] text-[#FFF9F3] text-sm font-semibold hover:bg-[#783D72] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-[11px] text-[#5C535F] flex items-start gap-1.5 leading-relaxed">
            <Sparkles className="w-3.5 h-3.5 text-[#783D72] shrink-0 mt-0.5" />
            <span>
              Simulated demo checkout—no real payments or financial credentials are processed.
            </span>
          </p>
        </aside>
      </div>
    </div>
  );
};
