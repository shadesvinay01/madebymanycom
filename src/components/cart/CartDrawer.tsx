import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag, Tag, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SafeImage } from '../ui/SafeImage';
import { formatPrice } from '../../utils/format';

export const CartDrawer: React.FC = () => {
  const {
    isCartDrawerOpen,
    closeCartDrawer,
    cartDetailed,
    cartCount,
    cartSubtotal,
    cartDiscount,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    updateCartQuantity,
    removeFromCart,
    settings,
  } = useApp();

  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (!isCartDrawerOpen) return null;

  const shippingEstimate =
    cartSubtotal === 0
      ? 0
      : cartSubtotal >= settings.freeShippingThreshold
        ? 0
        : settings.standardShippingFee;
  const taxable = Math.max(0, cartSubtotal - cartDiscount);
  const illustrativeTax = Math.round(taxable * 0.05);
  const estimatedTotal = taxable + shippingEstimate + illustrativeTax;
  const remainingForFreeShipping = Math.max(0, settings.freeShippingThreshold - cartSubtotal);

  const handleCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCouponCode(couponInput);
    setCouponMsg({ ok: res.ok, text: res.message });
    if (res.ok) setCouponInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#28232A]/60 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeCartDrawer();
      }}
    >
      <div className="w-full max-w-md bg-[#FFF9F3] h-full shadow-2xl flex flex-col border-l border-[#54264F]/15">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#54264F]/10 bg-[#FAF1E6]/80">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#54264F]" />
            <h2 className="font-serif text-xl text-[#28232A]">Your Bag ({cartCount})</h2>
          </div>
          <button
            type="button"
            onClick={closeCartDrawer}
            aria-label="Close shopping bag"
            className="p-2 rounded-full text-[#5C535F] hover:bg-[#EEE5F5] hover:text-[#54264F] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping progress */}
        {cartDetailed.length > 0 && (
          <div className="px-6 py-3 bg-[#EEE5F5]/60 border-b border-[#54264F]/10 text-xs text-[#54264F]">
            {remainingForFreeShipping === 0 ? (
              <p className="font-medium">
                You’ve unlocked complimentary standard demo shipping!
              </p>
            ) : (
              <p>
                Add{' '}
                <span className="font-semibold">
                  {formatPrice(remainingForFreeShipping, settings.currencySymbol)}
                </span>{' '}
                more for free standard shipping.
              </p>
            )}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {cartDetailed.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#EEE5F5] text-[#54264F] flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <h3 className="font-serif text-2xl text-[#28232A] mb-2">Your bag is empty</h3>
              <p className="text-sm text-[#5C535F] max-w-xs mb-6 leading-relaxed">
                Explore small-batch ceramics, handwoven accessories, and thoughtful gifts made by
                independent creators.
              </p>
              <button
                type="button"
                onClick={() => {
                  closeCartDrawer();
                  navigate('/shop');
                }}
                className="px-6 py-3 rounded-full bg-[#54264F] text-[#FFF9F3] text-sm font-medium hover:bg-[#783D72] transition-colors cursor-pointer"
              >
                Explore the Collection
              </button>
            </div>
          ) : (
            cartDetailed.map((item) => (
              <div
                key={`${item.productId}-${item.variantId || 'default'}`}
                className="flex gap-4 pb-5 border-b border-[#54264F]/10"
              >
                <Link
                  to={`/product/${item.product.slug}`}
                  onClick={closeCartDrawer}
                  className="shrink-0"
                >
                  <SafeImage
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-20 h-24 rounded-xl object-cover border border-[#54264F]/10"
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.product.slug}`}
                        onClick={closeCartDrawer}
                        className="font-serif text-base text-[#28232A] hover:text-[#54264F] leading-snug line-clamp-2"
                      >
                        {item.product.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.variantId)}
                        aria-label={`Remove ${item.product.name}`}
                        className="p-1 text-[#5C535F] hover:text-[#9E2A45] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#783D72] mt-0.5">{item.product.creatorName}</p>
                    {item.variantLabel && (
                      <p className="text-xs text-[#5C535F] mt-0.5">{item.variantLabel}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center rounded-full border border-[#54264F]/20 bg-[#FAF1E6]">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.quantity - 1, item.variantId)
                        }
                        aria-label="Decrease quantity"
                        className="p-1.5 text-[#54264F] hover:bg-[#EEE5F5] rounded-l-full cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold text-[#28232A]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.productId, item.quantity + 1, item.variantId)
                        }
                        aria-label="Increase quantity"
                        className="p-1.5 text-[#54264F] hover:bg-[#EEE5F5] rounded-r-full cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-[#28232A]">
                      {formatPrice(item.unitPrice * item.quantity, settings.currencySymbol)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals & Actions */}
        {cartDetailed.length > 0 && (
          <div className="p-6 bg-[#FAF1E6] border-t border-[#54264F]/15 space-y-4">
            {/* Coupon input */}
            {appliedCoupon ? (
              <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#EEE5F5] border border-[#54264F]/20 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#54264F]">
                  <Tag className="w-3.5 h-3.5" />
                  {appliedCoupon.code} applied (
                  -{formatPrice(cartDiscount, settings.currencySymbol)})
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
              <form onSubmit={handleCoupon} className="space-y-1.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Promo code (e.g. WELCOME10)"
                    className="flex-1 px-3.5 py-2 rounded-full bg-[#FFF9F3] border border-[#54264F]/20 text-xs focus:border-[#54264F] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-full bg-[#EEE5F5] text-[#54264F] text-xs font-semibold hover:bg-[#54264F] hover:text-[#FFF9F3] transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {couponMsg && (
                  <p className={`text-[11px] ${couponMsg.ok ? 'text-[#586B51]' : 'text-[#9E2A45]'}`}>
                    {couponMsg.text}
                  </p>
                )}
              </form>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5C535F]">
                <span>Subtotal</span>
                <span>{formatPrice(cartSubtotal, settings.currencySymbol)}</span>
              </div>
              {cartDiscount > 0 && (
                <div className="flex justify-between text-[#586B51]">
                  <span>Discount</span>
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
                <span>Illustrative Tax (5% Demo)</span>
                <span>{formatPrice(illustrativeTax, settings.currencySymbol)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base text-[#28232A] pt-2 border-t border-[#54264F]/10">
                <span>Estimated Total</span>
                <span>{formatPrice(estimatedTotal, settings.currencySymbol)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  closeCartDrawer();
                  navigate('/cart');
                }}
                className="py-3 rounded-full border border-[#54264F] text-[#54264F] text-xs font-semibold hover:bg-[#EEE5F5] transition-colors cursor-pointer"
              >
                View Full Bag
              </button>
              <button
                type="button"
                onClick={() => {
                  closeCartDrawer();
                  navigate('/checkout');
                }}
                className="py-3 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold hover:bg-[#783D72] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Checkout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
