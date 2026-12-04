import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  User,
  Package,
  MapPin,
  Heart,
  Bell,
  LogOut,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  ArrowLeft,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { OrderStatus } from '../types';
import { formatDate, formatPrice } from '../utils/format';
import { SafeImage } from '../components/ui/SafeImage';
import { EmptyState } from '../components/ui/EmptyState';

type AccountTab = 'overview' | 'profile' | 'orders' | 'addresses' | 'notifications';

const ORDER_MILESTONES: OrderStatus[] = [
  'Order Placed',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export const AccountPage: React.FC = () => {
  const { orderId } = useParams<{ orderId?: string }>();
  const navigate = useNavigate();
  const {
    currentUser,
    orders,
    wishlist,
    products,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    updateProfile,
    saveAddress,
    deleteAddress,
    cancelDemoOrder,
    logoutDemoUser,
    settings,
  } = useApp();

  const [tab, setTab] = useState<AccountTab>(orderId ? 'orders' : 'overview');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(orderId || null);

  // Profile edit state
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');

  // New address form
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPin, setAddrPin] = useState('');
  const [addrCountry, setAddrCountry] = useState('India');

  useEffect(() => {
    if (orderId) {
      setTab('orders');
      setSelectedOrderId(orderId);
    }
  }, [orderId]);

  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.fullName);
      setPhone(currentUser.phone || '');
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={User}
          title="Sign in to view your demo account"
          description="Use any quick-select demo profile or create a local demo customer account to view orders, addresses, and notifications."
          actionLabel="Sign In / Register (Demo)"
          actionTo="/login"
        />
      </div>
    );
  }

  const userOrders = orders.filter(
    (o) => o.userId === currentUser.id || o.customerEmail === currentUser.email
  );
  const activeOrder = userOrders.find((o) => o.id === selectedOrderId) || orders.find((o) => o.id === selectedOrderId);
  const savedProducts = products.filter((p) => wishlist.includes(p.id));
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLine.trim() || !addrCity.trim() || !addrState.trim() || !addrPin.trim()) return;
    saveAddress({
      label: addrLabel.trim() || 'Home',
      fullName: currentUser.fullName,
      phone: currentUser.phone || '+91 98201 00000',
      line1: addrLine.trim(),
      city: addrCity.trim(),
      state: addrState.trim(),
      postalCode: addrPin.trim(),
      country: addrCountry.trim() || 'India',
      isDefault: currentUser.addresses.length === 0,
    });
    setAddrLine('');
    setAddrCity('');
    setAddrState('');
    setAddrPin('');
    setShowAddrForm(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#54264F]/10 mb-8">
        <div>
          <span className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold">
            Demo Customer Dashboard
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#28232A] mt-1">
            Hello, {currentUser.fullName}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            logoutDemoUser();
            navigate('/');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#54264F]/25 text-xs font-semibold text-[#9E2A45] hover:bg-[#F5DDE6]/60 cursor-pointer self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Nav */}
        <aside className="lg:col-span-3 p-3 rounded-2xl bg-[#FAF1E6] border border-[#54264F]/10 space-y-1">
          {[
            { id: 'overview' as const, label: 'Overview', icon: User },
            { id: 'profile' as const, label: 'Personal Information', icon: User },
            { id: 'orders' as const, label: `My Orders (${userOrders.length})`, icon: Package },
            { id: 'addresses' as const, label: `Saved Addresses (${currentUser.addresses.length})`, icon: MapPin },
            { id: 'notifications' as const, label: `Notifications (${unreadCount})`, icon: Bell },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setSelectedOrderId(null);
                }}
                className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#54264F] text-[#FFF9F3]'
                    : 'text-[#28232A] hover:bg-[#EEE5F5]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <Link
            to="/wishlist"
            className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium text-[#28232A] hover:bg-[#EEE5F5]"
          >
            <Heart className="w-4 h-4" />
            <span>Wishlist ({savedProducts.length})</span>
          </Link>
        </aside>

        {/* Content Area */}
        <div className="lg:col-span-9 space-y-6">
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10">
                  <p className="text-xs text-[#5C535F]">Demo Orders</p>
                  <p className="font-serif text-3xl text-[#54264F] mt-1">{userOrders.length}</p>
                </div>
                <div className="p-5 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10">
                  <p className="text-xs text-[#5C535F]">Wishlist Items</p>
                  <p className="font-serif text-3xl text-[#54264F] mt-1">{savedProducts.length}</p>
                </div>
                <div className="p-5 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10">
                  <p className="text-xs text-[#5C535F]">Creators Followed</p>
                  <p className="font-serif text-3xl text-[#54264F] mt-1">
                    {currentUser.followedCreatorIds.length}
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#FAF1E6] border border-[#54264F]/10 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl text-[#28232A]">Recent Demo Orders</h2>
                  <button
                    type="button"
                    onClick={() => setTab('orders')}
                    className="text-xs font-semibold text-[#54264F] hover:underline cursor-pointer"
                  >
                    View all →
                  </button>
                </div>
                {userOrders.slice(0, 2).map((o) => (
                  <div
                    key={o.id}
                    className="p-4 rounded-xl bg-[#FFF9F3] border border-[#54264F]/10 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#54264F]">{o.orderNumber}</p>
                      <p className="text-xs text-[#5C535F]">
                        {formatDate(o.createdAt)} · {o.items.length} item(s) ·{' '}
                        {formatPrice(o.total, settings.currencySymbol)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#EEE5F5] text-xs font-medium text-[#54264F]">
                        {o.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrderId(o.id);
                          setTab('orders');
                        }}
                        className="text-xs font-semibold text-[#54264F] hover:underline cursor-pointer"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'profile' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateProfile({ fullName, phone });
              }}
              className="p-6 sm:p-8 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 space-y-4 max-w-xl"
            >
              <h2 className="font-serif text-2xl text-[#28232A]">Personal Information</h2>
              <div>
                <label htmlFor="prof-name" className="block text-xs font-medium text-[#5C535F] mb-1">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C535F] mb-1">Email</label>
                <input
                  type="email"
                  value={currentUser.email}
                  disabled
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6]/50 border border-[#54264F]/10 text-sm text-[#5C535F]"
                />
              </div>
              <div>
                <label htmlFor="prof-phone" className="block text-xs font-medium text-[#5C535F] mb-1">
                  Phone Number
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold hover:bg-[#783D72] cursor-pointer"
              >
                Save Changes
              </button>
            </form>
          )}

          {tab === 'orders' && !activeOrder && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-[#28232A]">My Demo Orders</h2>
              {userOrders.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="No orders yet"
                  description="Complete a simulated checkout to see your demo order timeline here."
                  actionLabel="Browse Creations"
                  actionTo="/shop"
                />
              ) : (
                userOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-5 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-[#54264F]">{order.orderNumber}</p>
                        <p className="text-xs text-[#5C535F]">
                          Placed {formatDate(order.createdAt)} · {order.estimatedDelivery}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-[#EEE5F5] text-xs font-semibold text-[#54264F]">
                          {order.status}
                        </span>
                        <span className="text-sm font-semibold text-[#28232A]">
                          {formatPrice(order.total, settings.currencySymbol)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#54264F]/10">
                      <div className="flex -space-x-2">
                        {order.items.map((item) => (
                          <SafeImage
                            key={item.productId}
                            src={item.productImage}
                            alt={item.productName}
                            className="w-10 h-10 rounded-full object-cover border-2 border-[#FFF9F3]"
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedOrderId(order.id)}
                        className="px-4 py-2 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold hover:bg-[#783D72] cursor-pointer"
                      >
                        Track &amp; View Details
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'orders' && activeOrder && (
            <div className="p-6 sm:p-8 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/15 space-y-6">
              <button
                type="button"
                onClick={() => {
                  setSelectedOrderId(null);
                  navigate('/account');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#54264F] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Orders</span>
              </button>

              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-widest text-[#783D72] font-semibold">
                    Demo Order Timeline
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl text-[#28232A] mt-1">
                    {activeOrder.orderNumber}
                  </h2>
                  <p className="text-xs text-[#5C535F] mt-1">
                    {activeOrder.estimatedDelivery} · Payment: {activeOrder.paymentMethod.toUpperCase()} (Demo)
                  </p>
                </div>

                {['Order Placed', 'Confirmed', 'Processing'].includes(activeOrder.status) && (
                  <button
                    type="button"
                    onClick={() => cancelDemoOrder(activeOrder.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#9E2A45]/40 text-xs font-semibold text-[#9E2A45] hover:bg-[#F5DDE6]/60 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Cancel Demo Order</span>
                  </button>
                )}
              </div>

              {/* Visual Progress Bar */}
              {activeOrder.status !== 'Cancelled' ? (
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-2">
                  {ORDER_MILESTONES.map((milestone, idx) => {
                    const currentIdx = ORDER_MILESTONES.indexOf(activeOrder.status);
                    const reached = currentIdx >= idx;
                    return (
                      <div
                        key={milestone}
                        className={`p-3 rounded-xl border text-center ${
                          reached
                            ? 'bg-[#EEE5F5] border-[#54264F]/30 text-[#54264F]'
                            : 'bg-[#FAF1E6]/60 border-[#54264F]/10 text-[#5C535F]'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-4 h-4 mx-auto mb-1 ${
                            reached ? 'text-[#54264F]' : 'text-[#5C535F]/35'
                          }`}
                        />
                        <p className="text-[11px] font-medium leading-tight">{milestone}</p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#F5DDE6] text-[#9E2A45] text-sm font-medium">
                  This demo order has been cancelled.
                </div>
              )}

              {/* Activity Log */}
              <div className="space-y-2.5 pt-2">
                <h3 className="text-xs uppercase tracking-wider text-[#783D72] font-semibold">
                  Timeline History
                </h3>
                <div className="space-y-2">
                  {activeOrder.timeline.map((ev, i) => (
                    <div
                      key={`${ev.status}-${i}`}
                      className="flex items-start justify-between gap-4 text-xs p-3 rounded-xl bg-[#FAF1E6]"
                    >
                      <div>
                        <strong className="text-[#54264F]">{ev.status}</strong>
                        <p className="text-[#5C535F] mt-0.5">{ev.note}</p>
                      </div>
                      <span className="text-[#5C535F] shrink-0">{formatDate(ev.timestamp)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Items */}
              <div className="space-y-3 pt-2 border-t border-[#54264F]/10">
                <h3 className="text-xs uppercase tracking-wider text-[#783D72] font-semibold">
                  Items in Order
                </h3>
                {activeOrder.items.map((item) => (
                  <div
                    key={`${item.productId}-${item.variantLabel}`}
                    className="flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <SafeImage
                        src={item.productImage}
                        alt={item.productName}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div>
                        <p className="text-sm font-medium text-[#28232A]">{item.productName}</p>
                        <p className="text-xs text-[#5C535F]">
                          By {item.creatorName} · Qty {item.quantity}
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

          {tab === 'addresses' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#28232A]">Saved Demo Addresses</h2>
                <button
                  type="button"
                  onClick={() => setShowAddrForm((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold hover:bg-[#783D72] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Address</span>
                </button>
              </div>

              {showAddrForm && (
                <form
                  onSubmit={handleSaveAddress}
                  className="p-5 rounded-2xl bg-[#FAF1E6] border border-[#54264F]/15 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Label (e.g. Home, Studio)"
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      className="px-4 py-2.5 rounded-xl bg-[#FFF9F3] border border-[#54264F]/20 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Address Line *"
                      value={addrLine}
                      onChange={(e) => setAddrLine(e.target.value)}
                      className="px-4 py-2.5 rounded-xl bg-[#FFF9F3] border border-[#54264F]/20 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="City *"
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      className="px-4 py-2.5 rounded-xl bg-[#FFF9F3] border border-[#54264F]/20 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="State *"
                      value={addrState}
                      onChange={(e) => setAddrState(e.target.value)}
                      className="px-4 py-2.5 rounded-xl bg-[#FFF9F3] border border-[#54264F]/20 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Postal Code *"
                      value={addrPin}
                      onChange={(e) => setAddrPin(e.target.value)}
                      className="px-4 py-2.5 rounded-xl bg-[#FFF9F3] border border-[#54264F]/20 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Country"
                      value={addrCountry}
                      onChange={(e) => setAddrCountry(e.target.value)}
                      className="px-4 py-2.5 rounded-xl bg-[#FFF9F3] border border-[#54264F]/20 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold cursor-pointer"
                  >
                    Save Demo Address
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {currentUser.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="p-5 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 flex justify-between items-start gap-3"
                  >
                    <div className="text-sm space-y-1">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EEE5F5] text-[#54264F] text-[11px] font-semibold">
                        {addr.label}
                      </span>
                      <p className="font-medium text-[#28232A] pt-1">{addr.line1}</p>
                      <p className="text-xs text-[#5C535F]">
                        {addr.city}, {addr.state} {addr.postalCode}
                      </p>
                      <p className="text-xs text-[#5C535F]">{addr.country}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteAddress(addr.id)}
                      aria-label="Delete address"
                      className="p-2 text-[#5C535F] hover:text-[#9E2A45] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#28232A]">Notification Centre</h2>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="text-xs font-semibold text-[#54264F] hover:underline cursor-pointer"
                >
                  Mark all as read
                </button>
              </div>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => markNotificationRead(n.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-colors ${
                    n.read
                      ? 'bg-[#FFF9F3] border-[#54264F]/10'
                      : 'bg-[#EEE5F5]/70 border-[#54264F]/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#28232A]">{n.title}</p>
                    <span className="text-xs text-[#5C535F]">{formatDate(n.date)}</span>
                  </div>
                  <p className="text-xs text-[#5C535F] mt-1">{n.message}</p>
                  {n.link && (
                    <Link
                      to={n.link}
                      className="inline-block text-xs font-semibold text-[#54264F] hover:underline mt-2"
                    >
                      Open →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
