import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingBag,
  UserCheck,
  Tag,
  FileEdit,
  Settings as SettingsIcon,
  CheckCircle2,
  XCircle,
  PauseCircle,
  Star,
  AlertCircle,
  Trash2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../context/AppContext';
import type { Order, OrderStatus, ProductApprovalStatus } from '../types';
import { formatDate, formatPrice } from '../utils/format';
import { SafeImage } from '../components/ui/SafeImage';
import { Modal } from '../components/ui/Modal';

type AdminTab =
  | 'overview'
  | 'creators'
  | 'products'
  | 'orders'
  | 'customers'
  | 'promotions'
  | 'content'
  | 'settings';

const ADMIN_REVENUE_CHART = [
  { month: 'Jul', sales: 64000 },
  { month: 'Aug', sales: 78500 },
  { month: 'Sep', sales: 92400 },
  { month: 'Oct', sales: 118000 },
  { month: 'Nov', sales: 149500 },
  { month: 'Dec', sales: 132000 },
];

export const AdminDashboardPage: React.FC = () => {
  const {
    currentUser,
    loginQuickRole,
    orders,
    products,
    creators,
    applications,
    demoUsers,
    coupons,
    settings,
    reviewCreatorApplication,
    updateCreatorStatus,
    toggleCreatorHighlight,
    updateProductApproval,
    toggleFeaturedProduct,
    deleteCreatorProduct,
    updateOrderStatus,
    upsertCoupon,
    toggleCouponActive,
    updateStorefrontSettings,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState<OrderStatus | 'All'>('All');
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Coupon form
  const [cCode, setCCode] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cType, setCType] = useState<'percentage' | 'flat'>('percentage');
  const [cValue, setCValue] = useState('10');
  const [cMin, setCMin] = useState('500');

  // Storefront content & settings form
  const [heroHeadline, setHeroHeadline] = useState(settings.heroHeadline);
  const [heroSubheading, setHeroSubheading] = useState(settings.heroSubheading);
  const [announcementText, setAnnouncementText] = useState(settings.announcementText);
  const [storeName, setStoreName] = useState(settings.storeName);
  const [currencySymbol, setCurrencySymbol] = useState(settings.currencySymbol);
  const [commissionPercent, setCommissionPercent] = useState(String(settings.commissionPercent));
  const [standardFee, setStandardFee] = useState(String(settings.standardShippingFee));
  const [freeThreshold, setFreeThreshold] = useState(String(settings.freeShippingThreshold));
  const [expressFee, setExpressFee] = useState(String(settings.expressShippingFee));
  const [codEnabled, setCodEnabled] = useState(settings.codEnabled);

  const isAdmin = currentUser?.role === 'admin';

  const totalDemoSales = useMemo(
    () => orders.filter((o) => o.status !== 'Cancelled').reduce((sum, o) => sum + o.total, 0),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderFilter !== 'All' && o.status !== orderFilter) return false;
      if (!q) return true;
      return `${o.orderNumber} ${o.customerName} ${o.customerEmail}`.toLowerCase().includes(q);
    });
  }, [orders, orderSearch, orderFilter]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    return demoUsers.filter((u) => {
      if (!q) return true;
      return `${u.fullName} ${u.email}`.toLowerCase().includes(q);
    });
  }, [demoUsers, customerSearch]);

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cCode.trim() || !cDesc.trim()) return;
    upsertCoupon({
      code: cCode.trim().toUpperCase(),
      description: cDesc.trim(),
      type: cType,
      value: Math.max(1, Number(cValue) || 10),
      minOrder: Math.max(0, Number(cMin) || 0),
      active: true,
      expiresAt: '2026-12-31',
    });
    setCCode('');
    setCDesc('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {!isAdmin && (
        <div className="mb-6 p-4 rounded-2xl bg-[#EEE5F5] border border-[#54264F]/20 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3 text-xs sm:text-sm text-[#54264F]">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p>
              <strong>Admin Demo Console:</strong> Switch to the clearly labelled{' '}
              <em>Marketplace Curator (Demo Admin)</em> account to simulate marketplace
              administration.
            </p>
          </div>
          <button
            type="button"
            onClick={() => loginQuickRole('admin')}
            className="px-4 py-2 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold hover:bg-[#783D72] cursor-pointer"
          >
            Log In as Demo Admin
          </button>
        </div>
      )}

      <div className="pb-6 border-b border-[#54264F]/10 mb-8">
        <span className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold">
          Marketplace Operations (Demo Simulation)
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#28232A] mt-1">
          MADE BY MANY — Admin Console
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 p-3 rounded-2xl bg-[#FAF1E6] border border-[#54264F]/10 space-y-1">
          {[
            { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
            {
              id: 'creators' as const,
              label: `Creators & Apps (${applications.length})`,
              icon: Users,
            },
            { id: 'products' as const, label: `Products (${products.length})`, icon: Package },
            { id: 'orders' as const, label: `Orders (${orders.length})`, icon: ShoppingBag },
            { id: 'customers' as const, label: `Customers (${demoUsers.length})`, icon: UserCheck },
            { id: 'promotions' as const, label: `Coupons (${coupons.length})`, icon: Tag },
            { id: 'content' as const, label: 'Content & Featured', icon: FileEdit },
            { id: 'settings' as const, label: 'Storefront Settings', icon: SettingsIcon },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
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
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6">
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
                {[
                  { label: 'Total Orders', value: orders.length },
                  { label: 'Catalog Products', value: products.length },
                  { label: 'Demo Users', value: demoUsers.length },
                  {
                    label: 'Creator Apps',
                    value: applications.filter((a) => a.status !== 'Approved').length,
                  },
                  {
                    label: 'Demo GMV',
                    value: formatPrice(totalDemoSales, settings.currencySymbol),
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="p-4 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10"
                  >
                    <p className="text-[11px] text-[#5C535F]">{stat.label}</p>
                    <p className="font-serif text-2xl text-[#54264F] mt-1">{stat.value}</p>
                  </div>
                ))}
              </div>

              <div className="p-6 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 space-y-4">
                <div>
                  <h2 className="font-serif text-xl text-[#28232A]">
                    Illustrative Marketplace Revenue (Demo)
                  </h2>
                  <p className="text-xs text-[#5C535F]">Sample 6-month demonstration metrics</p>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ADMIN_REVENUE_CHART}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#54264F15" />
                      <XAxis dataKey="month" stroke="#5C535F" fontSize={12} />
                      <YAxis stroke="#5C535F" fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="sales" fill="#54264F" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* CREATOR MANAGEMENT */}
          {tab === 'creators' && (
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="font-serif text-2xl text-[#28232A]">
                  Creator Applications ({applications.length})
                </h2>
                {applications.map((app) => (
                  <div
                    key={app.id}
                    className="p-5 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-serif text-xl text-[#28232A]">{app.shopName}</p>
                        <p className="text-xs text-[#5C535F]">
                          {app.fullName} · {app.email} · {app.categories.join(', ')}
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#EEE5F5] text-xs font-semibold text-[#54264F]">
                        {app.status}
                      </span>
                    </div>
                    <p className="text-sm text-[#5C535F]">{app.craftDescription}</p>
                    <div className="flex flex-wrap gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => reviewCreatorApplication(app.id, 'Approved')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold hover:bg-[#783D72] cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve Creator</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewCreatorApplication(app.id, 'Under Review')}
                        className="px-4 py-2 rounded-full bg-[#FAF1E6] text-[#28232A] text-xs font-semibold border border-[#54264F]/15 cursor-pointer"
                      >
                        Mark Under Review
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewCreatorApplication(app.id, 'Rejected')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#9E2A45]/30 text-[#9E2A45] text-xs font-semibold hover:bg-[#F5DDE6]/50 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <h2 className="font-serif text-2xl text-[#28232A]">
                  Registered Demo Creators ({creators.length})
                </h2>
                <div className="space-y-3">
                  {creators.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <SafeImage
                          src={c.avatar}
                          alt={c.shopName}
                          className="w-12 h-12 rounded-xl object-cover"
                        />
                        <div>
                          <Link
                            to={`/creators/${c.slug}`}
                            className="font-serif text-lg text-[#28232A] hover:text-[#54264F]"
                          >
                            {c.shopName}
                          </Link>
                          <p className="text-xs text-[#5C535F]">
                            {c.speciality} · Status:{' '}
                            <strong className="capitalize">{c.status}</strong>
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateCreatorStatus(
                              c.id,
                              c.status === 'suspended' ? 'approved' : 'suspended'
                            )
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FAF1E6] text-xs font-medium text-[#54264F] border border-[#54264F]/20 cursor-pointer"
                        >
                          <PauseCircle className="w-3.5 h-3.5" />
                          <span>{c.status === 'suspended' ? 'Reinstate' : 'Suspend (Demo)'}</span>
                        </button>
                        <Link
                          to={`/creators/${c.slug}`}
                          className="px-3 py-1.5 rounded-full bg-[#EEE5F5] text-xs font-medium text-[#54264F]"
                        >
                          View Profile
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PRODUCT MANAGEMENT */}
          {tab === 'products' && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-[#28232A]">
                All Marketplace Listings ({products.length})
              </h2>
              <div className="space-y-3">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <SafeImage
                        src={p.images[0]}
                        alt={p.name}
                        className="w-12 h-12 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-[#28232A] truncate">{p.name}</p>
                        <p className="text-xs text-[#5C535F]">
                          {p.creatorName} · {formatPrice(p.price, settings.currencySymbol)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleFeaturedProduct(p.id)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                          p.isFeatured
                            ? 'bg-[#54264F] text-[#FFF9F3]'
                            : 'bg-[#FAF1E6] text-[#5C535F]'
                        }`}
                      >
                        <Star className="w-3 h-3" />
                        <span>{p.isFeatured ? 'Featured' : 'Feature'}</span>
                      </button>

                      <select
                        aria-label={`Approval status for ${p.name}`}
                        value={p.status}
                        onChange={(e) =>
                          updateProductApproval(p.id, e.target.value as ProductApprovalStatus)
                        }
                        className="px-3 py-1.5 rounded-full bg-[#EEE5F5] text-xs font-medium text-[#54264F]"
                      >
                        <option value="approved">Approved</option>
                        <option value="pending">Pending</option>
                        <option value="rejected">Rejected</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => deleteCreatorProduct(p.id)}
                        aria-label={`Delete ${p.name}`}
                        className="p-2 rounded-full text-[#9E2A45] hover:bg-[#F5DDE6] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ORDER MANAGEMENT */}
          {tab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-2xl text-[#28232A]">All Demo Orders</h2>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search order # or customer..."
                    className="px-4 py-2 rounded-full bg-[#FAF1E6] border border-[#54264F]/20 text-xs"
                  />
                  <select
                    value={orderFilter}
                    onChange={(e) => setOrderFilter(e.target.value as typeof orderFilter)}
                    className="px-3 py-2 rounded-full bg-[#FAF1E6] border border-[#54264F]/20 text-xs"
                  >
                    <option value="All">All Statuses</option>
                    {(
                      [
                        'Order Placed',
                        'Confirmed',
                        'Processing',
                        'Shipped',
                        'Out for Delivery',
                        'Delivered',
                        'Cancelled',
                      ] as OrderStatus[]
                    ).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                {filteredOrders.map((o) => (
                  <div
                    key={o.id}
                    className="p-4 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#54264F]">{o.orderNumber}</p>
                      <p className="text-xs text-[#5C535F]">
                        {o.customerName} · {formatDate(o.createdAt)} ·{' '}
                        {formatPrice(o.total, settings.currencySymbol)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={o.status}
                        onChange={(e) =>
                          updateOrderStatus(o.id, e.target.value as OrderStatus, 'Updated by Demo Admin')
                        }
                        className="px-3 py-1.5 rounded-full bg-[#EEE5F5] text-xs font-semibold text-[#54264F]"
                      >
                        {(
                          [
                            'Order Placed',
                            'Confirmed',
                            'Processing',
                            'Shipped',
                            'Out for Delivery',
                            'Delivered',
                            'Cancelled',
                          ] as OrderStatus[]
                        ).map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(o)}
                        className="px-3 py-1.5 rounded-full border border-[#54264F]/25 text-xs font-medium text-[#54264F] cursor-pointer"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CUSTOMERS */}
          {tab === 'customers' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-serif text-2xl text-[#28232A]">Demo Accounts</h2>
                <input
                  type="text"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search demo users..."
                  className="px-4 py-2 rounded-full bg-[#FAF1E6] border border-[#54264F]/20 text-xs"
                />
              </div>
              <div className="space-y-3">
                {filteredCustomers.map((u) => {
                  const userOrdCount = orders.filter((o) => o.userId === u.id).length;
                  return (
                    <div
                      key={u.id}
                      className="p-4 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#28232A]">{u.fullName}</p>
                        <p className="text-xs text-[#5C535F]">
                          {u.email} · Role: <span className="uppercase">{u.role}</span>
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#FAF1E6] text-xs font-medium text-[#54264F]">
                        {userOrdCount} orders
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* PROMOTIONS / COUPONS */}
          {tab === 'promotions' && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateCoupon}
                className="p-6 rounded-2xl bg-[#FAF1E6] border border-[#54264F]/10 space-y-4"
              >
                <h2 className="font-serif text-xl text-[#28232A]">Create Demo Promo Coupon</h2>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Code (e.g. CRAFT20)"
                    value={cCode}
                    onChange={(e) => setCCode(e.target.value)}
                    className="px-3 py-2.5 rounded-xl bg-[#FFF9F3] border border-[#54264F]/20 text-xs uppercase"
                  />
                  <select
                    value={cType}
                    onChange={(e) => setCType(e.target.value as 'percentage' | 'flat')}
                    className="px-3 py-2.5 rounded-xl bg-[#FFF9F3] border border-[#54264F]/20 text-xs"
                  >
                    <option value="percentage">% Off</option>
                    <option value="flat">Flat ₹ Off</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Value"
                    value={cValue}
                    onChange={(e) => setCValue(e.target.value)}
                    className="px-3 py-2.5 rounded-xl bg-[#FFF9F3] border border-[#54264F]/20 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Min Order ₹"
                    value={cMin}
                    onChange={(e) => setCMin(e.target.value)}
                    className="px-3 py-2.5 rounded-xl bg-[#FFF9F3] border border-[#54264F]/20 text-xs"
                  />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Description (e.g. 20% off weekend artisan edit)"
                  value={cDesc}
                  onChange={(e) => setCDesc(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FFF9F3] border border-[#54264F]/20 text-xs"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold cursor-pointer"
                >
                  Save Demo Coupon
                </button>
              </form>

              <div className="space-y-3">
                {coupons.map((c) => (
                  <div
                    key={c.code}
                    className="p-4 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#54264F]">{c.code}</p>
                      <p className="text-xs text-[#5C535F]">
                        {c.description} · Min ₹{c.minOrder}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCouponActive(c.code)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                        c.active
                          ? 'bg-[#A9B9A1]/30 text-[#28232A]'
                          : 'bg-[#F5DDE6] text-[#9E2A45]'
                      }`}
                    >
                      {c.active ? 'Active' : 'Disabled'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CONTENT MANAGEMENT */}
          {tab === 'content' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateStorefrontSettings({
                    heroHeadline,
                    heroSubheading,
                    announcementText,
                  });
                }}
                className="p-6 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 space-y-4"
              >
                <h2 className="font-serif text-2xl text-[#28232A]">Homepage Banner &amp; Copy</h2>
                <div>
                  <label className="block text-xs font-medium text-[#5C535F] mb-1">
                    Top Announcement Bar
                  </label>
                  <input
                    type="text"
                    value={announcementText}
                    onChange={(e) => setAnnouncementText(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C535F] mb-1">
                    Hero Headline
                  </label>
                  <input
                    type="text"
                    value={heroHeadline}
                    onChange={(e) => setHeroHeadline(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C535F] mb-1">
                    Hero Supporting Text
                  </label>
                  <textarea
                    rows={3}
                    value={heroSubheading}
                    onChange={(e) => setHeroSubheading(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold cursor-pointer"
                >
                  Save Homepage Content
                </button>
              </form>

              <div className="p-6 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 space-y-4">
                <h3 className="font-serif text-xl text-[#28232A]">
                  Toggle Homepage Featured Products &amp; Creator Highlights
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {creators.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleCreatorHighlight(c.id)}
                      className={`p-3 rounded-xl border text-left text-xs flex items-center justify-between cursor-pointer ${
                        c.isHighlighted
                          ? 'bg-[#EEE5F5] border-[#54264F]/30 text-[#54264F]'
                          : 'bg-[#FAF1E6] border-[#54264F]/10 text-[#5C535F]'
                      }`}
                    >
                      <span className="font-medium">{c.shopName}</span>
                      <span>{c.isHighlighted ? 'Spotlighted ★' : 'Standard'}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SETTINGS */}
          {tab === 'settings' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateStorefrontSettings({
                  storeName,
                  currencySymbol,
                  commissionPercent: Number(commissionPercent) || 12,
                  standardShippingFee: Number(standardFee) || 79,
                  freeShippingThreshold: Number(freeThreshold) || 1499,
                  expressShippingFee: Number(expressFee) || 149,
                  codEnabled,
                });
              }}
              className="p-6 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 space-y-4 max-w-2xl"
            >
              <h2 className="font-serif text-2xl text-[#28232A]">Marketplace Configuration</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#5C535F] mb-1">Store Name</label>
                  <input
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C535F] mb-1">
                    Currency Symbol
                  </label>
                  <input
                    type="text"
                    value={currencySymbol}
                    onChange={(e) => setCurrencySymbol(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C535F] mb-1">
                    Demo Commission (%)
                  </label>
                  <input
                    type="number"
                    value={commissionPercent}
                    onChange={(e) => setCommissionPercent(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C535F] mb-1">
                    Free Shipping Threshold
                  </label>
                  <input
                    type="number"
                    value={freeThreshold}
                    onChange={(e) => setFreeThreshold(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C535F] mb-1">
                    Standard Shipping Fee
                  </label>
                  <input
                    type="number"
                    value={standardFee}
                    onChange={(e) => setStandardFee(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C535F] mb-1">
                    Express Shipping Fee
                  </label>
                  <input
                    type="number"
                    value={expressFee}
                    onChange={(e) => setExpressFee(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-[#28232A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={codEnabled}
                  onChange={(e) => setCodEnabled(e.target.checked)}
                  className="accent-[#54264F]"
                />
                <span>Enable Cash on Delivery (Demo option in checkout)</span>
              </label>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold cursor-pointer"
              >
                Save Marketplace Settings
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Order Detail Modal */}
      <Modal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder?.orderNumber}
        subtitle={selectedOrder ? `${selectedOrder.customerName} · ${selectedOrder.status}` : undefined}
      >
        {selectedOrder && (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-[#FAF1E6]">
              <p className="font-semibold text-[#28232A]">Shipping Address</p>
              <p className="text-xs text-[#5C535F] mt-1">
                {selectedOrder.shippingAddress.line1}, {selectedOrder.shippingAddress.city},{' '}
                {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.postalCode}
              </p>
            </div>
            <div className="space-y-2">
              {selectedOrder.items.map((item) => (
                <div key={item.productId} className="flex justify-between">
                  <span>
                    {item.productName} × {item.quantity}
                  </span>
                  <span className="font-medium">
                    {formatPrice(item.unitPrice * item.quantity, settings.currencySymbol)}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-[#54264F]/10 flex justify-between font-semibold text-[#54264F]">
              <span>Total</span>
              <span>{formatPrice(selectedOrder.total, settings.currencySymbol)}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
