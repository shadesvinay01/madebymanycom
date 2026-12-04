import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  ShoppingBag,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Order } from '../types';
import { formatPrice } from '../utils/format';
import { EmptyState } from '../components/ui/EmptyState';
import { SafeImage } from '../components/ui/SafeImage';

const STEPS = [
  'Customer Info',
  'Shipping Address',
  'Delivery Option',
  'Demo Payment',
  'Review Order',
  'Confirmation',
];

export const CheckoutPage: React.FC = () => {
  const {
    currentUser,
    cartDetailed,
    cartSubtotal,
    cartDiscount,
    appliedCoupon,
    settings,
    placeDemoOrder,
  } = useApp();

  const navigate = useNavigate();

  const defaultAddr = currentUser?.addresses.find((a) => a.isDefault) || currentUser?.addresses[0];

  const [step, setStep] = useState<number>(1);
  const [customerName, setCustomerName] = useState(currentUser?.fullName || '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '+91 98201 00000');

  const [addressLine, setAddressLine] = useState(defaultAddr?.line1 || '');
  const [city, setCity] = useState(defaultAddr?.city || '');
  const [stateName, setStateName] = useState(defaultAddr?.state || '');
  const [postalCode, setPostalCode] = useState(defaultAddr?.postalCode || '');
  const [country, setCountry] = useState(defaultAddr?.country || 'India');

  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod' | 'wallet'>('upi');
  const [simulateFailure, setSimulateFailure] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (cartDetailed.length === 0 && !confirmedOrder) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="No items in your bag to check out"
          description="Add a handmade creation to your shopping bag before starting checkout."
          actionLabel="Browse Creations"
          actionTo="/shop"
        />
      </div>
    );
  }

  const shippingFee =
    deliveryMethod === 'express'
      ? settings.expressShippingFee
      : cartSubtotal >= settings.freeShippingThreshold
        ? 0
        : settings.standardShippingFee;
  const taxable = Math.max(0, cartSubtotal - cartDiscount);
  const illustrativeTax = Math.round(taxable * 0.05);
  const totalAmount = taxable + shippingFee + illustrativeTax;

  const validateAndNext = () => {
    setFormError(null);
    if (step === 1) {
      if (!customerName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail) || customerPhone.trim().length < 7) {
        setFormError('Please enter a valid full name, email address, and phone number.');
        return;
      }
    }
    if (step === 2) {
      if (!addressLine.trim() || !city.trim() || !stateName.trim() || !postalCode.trim() || !country.trim()) {
        setFormError('Please complete all shipping address fields.');
        return;
      }
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const handlePlaceOrder = () => {
    setFormError(null);
    const res = placeDemoOrder({
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      shippingAddress: {
        id: `addr-${Date.now()}`,
        label: 'Checkout Address',
        fullName: customerName.trim(),
        phone: customerPhone.trim(),
        line1: addressLine.trim(),
        city: city.trim(),
        state: stateName.trim(),
        postalCode: postalCode.trim(),
        country: country.trim(),
      },
      deliveryMethod,
      paymentMethod,
      simulateFailure,
    });

    if (!res.ok) {
      setFormError(res.message);
      return;
    }

    if (res.order) {
      setConfirmedOrder(res.order);
      setStep(6);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Prototype Safety Banner */}
      <div className="mb-8 p-4 rounded-2xl bg-[#EEE5F5] border border-[#54264F]/15 flex items-start gap-3 text-xs sm:text-sm text-[#54264F]">
        <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
        <p>
          <strong>Interactive Prototype Checkout:</strong> Do not enter real card numbers or bank
          credentials. All payment methods below simulate an order locally without real charges.
        </p>
      </div>

      {/* Stepper */}
      <nav aria-label="Checkout steps" className="mb-10 overflow-x-auto no-scrollbar">
        <ol className="flex items-center gap-2 min-w-[600px]">
          {STEPS.map((label, index) => {
            const stepNum = index + 1;
            const active = step === stepNum;
            const completed = step > stepNum;
            return (
              <li key={label} className="flex-1 flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 ${
                    completed
                      ? 'bg-[#A9B9A1] text-[#28232A]'
                      : active
                        ? 'bg-[#54264F] text-[#FFF9F3]'
                        : 'bg-[#FAF1E6] text-[#5C535F] border border-[#54264F]/15'
                  }`}
                >
                  {completed ? '✓' : stepNum}
                </div>
                <span
                  className={`text-xs font-medium whitespace-nowrap ${
                    active ? 'text-[#54264F] font-semibold' : 'text-[#5C535F]'
                  }`}
                >
                  {label}
                </span>
                {index < STEPS.length - 1 && (
                  <div className="flex-1 h-px bg-[#54264F]/15 mx-1" aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      {/* STEP 6: ORDER CONFIRMATION */}
      {step === 6 && confirmedOrder ? (
        <div className="max-w-3xl mx-auto p-8 sm:p-12 rounded-3xl bg-[#FFF9F3] border border-[#54264F]/15 shadow-lg space-y-6 text-center">
          <div className="w-16 h-16 rounded-full bg-[#A9B9A1]/30 text-[#586B51] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <span className="text-xs uppercase tracking-widest text-[#783D72] font-semibold">
              Simulated Checkout Complete
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#28232A] mt-2">
              Thank You for Supporting Independent Makers
            </h1>
            <p className="text-sm text-[#5C535F] mt-2">
              Demo Order Number:{' '}
              <strong className="text-[#54264F]">{confirmedOrder.orderNumber}</strong>
            </p>
            <p className="text-xs text-[#5C535F] mt-1">
              Estimated Delivery: {confirmedOrder.estimatedDelivery}
            </p>
          </div>

          <div className="text-left p-5 rounded-2xl bg-[#FAF1E6] border border-[#54264F]/10 space-y-3">
            <h2 className="font-serif text-lg text-[#28232A]">Demo Order Summary</h2>
            {confirmedOrder.items.map((item) => (
              <div
                key={`${item.productId}-${item.variantLabel}`}
                className="flex items-center justify-between text-sm"
              >
                <span>
                  {item.productName} × {item.quantity}
                </span>
                <span className="font-medium">
                  {formatPrice(item.unitPrice * item.quantity, settings.currencySymbol)}
                </span>
              </div>
            ))}
            <div className="pt-3 border-t border-[#54264F]/10 flex justify-between font-semibold text-base text-[#54264F]">
              <span>Simulated Total ({confirmedOrder.paymentMethod.toUpperCase()})</span>
              <span>{formatPrice(confirmedOrder.total, settings.currencySymbol)}</span>
            </div>
          </div>

          <p className="text-xs text-[#5C535F]">
            Notice: This was a simulated prototype flow. No real financial transaction occurred.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to={`/account/orders/${confirmedOrder.id}`}
              className="px-6 py-3 rounded-full bg-[#54264F] text-[#FFF9F3] text-sm font-semibold hover:bg-[#783D72] transition-colors"
            >
              View Order &amp; Timeline
            </Link>
            <Link
              to="/shop"
              className="px-6 py-3 rounded-full border border-[#54264F]/30 text-[#54264F] text-sm font-semibold hover:bg-[#EEE5F5] transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Form Panel */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#FFF9F3] border border-[#54264F]/15 space-y-6">
            {formError && (
              <div
                role="alert"
                className="p-4 rounded-xl bg-[#F5DDE6] text-[#9E2A45] text-sm flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {/* STEP 1 */}
            {step === 1 && (
              <div className="space-y-4">
                <h1 className="font-serif text-2xl sm:text-3xl text-[#28232A]">
                  1. Customer Information
                </h1>
                <div className="space-y-3">
                  <div>
                    <label htmlFor="chk-name" className="block text-xs font-medium text-[#5C535F] mb-1">
                      Full Name *
                    </label>
                    <input
                      id="chk-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Aditi Sharma"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm focus:border-[#54264F] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-email" className="block text-xs font-medium text-[#5C535F] mb-1">
                      Email Address *
                    </label>
                    <input
                      id="chk-email"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm focus:border-[#54264F] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-phone" className="block text-xs font-medium text-[#5C535F] mb-1">
                      Phone Number *
                    </label>
                    <input
                      id="chk-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98201 00000"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm focus:border-[#54264F] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="space-y-4">
                <h1 className="font-serif text-2xl sm:text-3xl text-[#28232A]">
                  2. Shipping Address
                </h1>

                {currentUser && currentUser.addresses.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#783D72]">
                      Use Saved Demo Address
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {currentUser.addresses.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => {
                            setAddressLine(addr.line1);
                            setCity(addr.city);
                            setStateName(addr.state);
                            setPostalCode(addr.postalCode);
                            setCountry(addr.country);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-xs text-left hover:bg-[#EEE5F5] cursor-pointer"
                        >
                          <strong className="block text-[#54264F]">{addr.label}</strong>
                          <span className="text-[#5C535F]">{addr.city}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <label htmlFor="chk-addr" className="block text-xs font-medium text-[#5C535F] mb-1">
                      Address Line *
                    </label>
                    <input
                      id="chk-addr"
                      type="text"
                      value={addressLine}
                      onChange={(e) => setAddressLine(e.target.value)}
                      placeholder="House/Apartment, Street, Locality"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm focus:border-[#54264F] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="chk-city" className="block text-xs font-medium text-[#5C535F] mb-1">
                        City *
                      </label>
                      <input
                        id="chk-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm focus:border-[#54264F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="chk-state" className="block text-xs font-medium text-[#5C535F] mb-1">
                        State *
                      </label>
                      <input
                        id="chk-state"
                        type="text"
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm focus:border-[#54264F] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="chk-pin" className="block text-xs font-medium text-[#5C535F] mb-1">
                        Postal Code *
                      </label>
                      <input
                        id="chk-pin"
                        type="text"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm focus:border-[#54264F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="chk-country" className="block text-xs font-medium text-[#5C535F] mb-1">
                        Country *
                      </label>
                      <input
                        id="chk-country"
                        type="text"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm focus:border-[#54264F] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <div className="space-y-4">
                <h1 className="font-serif text-2xl sm:text-3xl text-[#28232A]">
                  3. Delivery Option (Demo)
                </h1>
                <div className="space-y-3">
                  <label
                    className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer ${
                      deliveryMethod === 'standard'
                        ? 'bg-[#EEE5F5]/70 border-[#54264F]'
                        : 'bg-[#FAF1E6] border-[#54264F]/15'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="delivery"
                        checked={deliveryMethod === 'standard'}
                        onChange={() => setDeliveryMethod('standard')}
                        className="accent-[#54264F]"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#28232A]">
                          Standard Artisan Dispatch (4–6 business days)
                        </p>
                        <p className="text-xs text-[#5C535F]">
                          Plastic-free recycled honeycomb packaging
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-[#54264F]">
                      {cartSubtotal >= settings.freeShippingThreshold
                        ? 'Free'
                        : formatPrice(settings.standardShippingFee, settings.currencySymbol)}
                    </span>
                  </label>

                  <label
                    className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer ${
                      deliveryMethod === 'express'
                        ? 'bg-[#EEE5F5]/70 border-[#54264F]'
                        : 'bg-[#FAF1E6] border-[#54264F]/15'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="delivery"
                        checked={deliveryMethod === 'express'}
                        onChange={() => setDeliveryMethod('express')}
                        className="accent-[#54264F]"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#28232A]">
                          Express Priority Dispatch (Demo Option, 2–3 days)
                        </p>
                        <p className="text-xs text-[#5C535F]">
                          Accelerated studio-to-door courier estimate
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-[#54264F]">
                      {formatPrice(settings.expressShippingFee, settings.currencySymbol)}
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* STEP 4 */}
            {step === 4 && (
              <div className="space-y-4">
                <h1 className="font-serif text-2xl sm:text-3xl text-[#28232A]">
                  4. Payment Method (Demonstration Only)
                </h1>
                <p className="text-xs text-[#5C535F]">
                  Select any simulated payment mode below. No sensitive card or banking data is
                  requested or stored.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { id: 'upi' as const, label: 'UPI (Demonstration Only)', desc: 'Instant demo verification' },
                    { id: 'card' as const, label: 'Card (Demonstration Only)', desc: 'Simulated Visa / Mastercard' },
                    ...(settings.codEnabled
                      ? [{ id: 'cod' as const, label: 'Cash on Delivery (Demo)', desc: 'Pay on illustrative arrival' }]
                      : []),
                    { id: 'wallet' as const, label: 'Digital Wallet (Demo)', desc: 'Configurable prototype option' },
                  ].map((opt) => (
                    <label
                      key={opt.id}
                      className={`p-4 rounded-2xl border cursor-pointer flex items-start gap-3 ${
                        paymentMethod === opt.id
                          ? 'bg-[#EEE5F5]/70 border-[#54264F]'
                          : 'bg-[#FAF1E6] border-[#54264F]/15'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === opt.id}
                        onChange={() => setPaymentMethod(opt.id)}
                        className="mt-1 accent-[#54264F]"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#28232A]">{opt.label}</p>
                        <p className="text-xs text-[#5C535F] mt-0.5">{opt.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>

                <label className="flex items-center gap-2.5 pt-2 text-xs text-[#5C535F] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={simulateFailure}
                    onChange={(e) => setSimulateFailure(e.target.checked)}
                    className="accent-[#9E2A45]"
                  />
                  <span>
                    Test mode: simulate payment gateway failure on review step
                  </span>
                </label>
              </div>
            )}

            {/* STEP 5 */}
            {step === 5 && (
              <div className="space-y-5">
                <h1 className="font-serif text-2xl sm:text-3xl text-[#28232A]">
                  5. Review Your Demo Order
                </h1>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="p-4 rounded-2xl bg-[#FAF1E6] space-y-1">
                    <p className="text-xs uppercase tracking-wider text-[#783D72] font-semibold">
                      Deliver To
                    </p>
                    <p className="font-semibold text-[#28232A]">{customerName}</p>
                    <p className="text-xs text-[#5C535F]">{addressLine}</p>
                    <p className="text-xs text-[#5C535F]">
                      {city}, {stateName} {postalCode}, {country}
                    </p>
                    <p className="text-xs text-[#5C535F]">{customerPhone}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#FAF1E6] space-y-1">
                    <p className="text-xs uppercase tracking-wider text-[#783D72] font-semibold">
                      Delivery &amp; Payment
                    </p>
                    <p className="text-sm text-[#28232A] capitalize">
                      {deliveryMethod} dispatch (Demo)
                    </p>
                    <p className="text-sm text-[#28232A] uppercase">
                      {paymentMethod} (Demonstration Only)
                    </p>
                    {appliedCoupon && (
                      <p className="text-xs text-[#586B51] font-medium">
                        Promo applied: {appliedCoupon.code}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  {cartDetailed.map((item) => (
                    <div
                      key={`${item.productId}-${item.variantId}`}
                      className="flex items-center justify-between gap-3 py-2 border-b border-[#54264F]/10"
                    >
                      <div className="flex items-center gap-3">
                        <SafeImage
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                        <div>
                          <p className="text-sm font-medium text-[#28232A]">{item.product.name}</p>
                          <p className="text-xs text-[#5C535F]">
                            Qty {item.quantity} {item.variantLabel ? `· ${item.variantLabel}` : ''}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-[#54264F]">
                        {formatPrice(item.unitPrice * item.quantity, settings.currencySymbol)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-[#54264F]/10">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setFormError(null);
                    setStep((s) => s - 1);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-[#54264F]/25 text-xs font-semibold text-[#54264F] hover:bg-[#EEE5F5] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('/cart')}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-[#54264F]/25 text-xs font-semibold text-[#54264F] hover:bg-[#EEE5F5] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Bag</span>
                </button>
              )}

              {step < 5 ? (
                <button
                  type="button"
                  onClick={validateAndNext}
                  className="inline-flex items-center gap-1.5 px-7 py-3 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold hover:bg-[#783D72] cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold hover:bg-[#783D72] cursor-pointer"
                >
                  <span>Confirm Simulated Order</span>
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right Summary Panel */}
          <aside className="lg:col-span-5 p-6 rounded-3xl bg-[#FAF1E6] border border-[#54264F]/15 space-y-4">
            <h2 className="font-serif text-xl text-[#28232A]">Bag Summary</h2>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {cartDetailed.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <SafeImage
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-10 h-10 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-medium text-[#28232A] truncate">{item.product.name}</p>
                      <p className="text-[#5C535F]">Qty {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-semibold text-[#54264F] shrink-0">
                    {formatPrice(item.unitPrice * item.quantity, settings.currencySymbol)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm pt-3 border-t border-[#54264F]/10">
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
                <span>Shipping</span>
                <span>
                  {shippingFee === 0
                    ? 'Complimentary'
                    : formatPrice(shippingFee, settings.currencySymbol)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-[#5C535F]">
                <span>Illustrative Tax (5%)</span>
                <span>{formatPrice(illustrativeTax, settings.currencySymbol)}</span>
              </div>
              <div className="flex justify-between font-semibold text-lg text-[#28232A] pt-2 border-t border-[#54264F]/10">
                <span>Total</span>
                <span>{formatPrice(totalAmount, settings.currencySymbol)}</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
