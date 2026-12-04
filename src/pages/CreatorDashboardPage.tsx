import React, { useState, useMemo } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  BarChart3,
  Wallet,
  Plus,
  Pencil,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../context/AppContext';
import type { OrderStatus, Product, ProductBadge } from '../types';
import { formatPrice, formatDate } from '../utils/format';
import { SafeImage } from '../components/ui/SafeImage';
import { Modal } from '../components/ui/Modal';

type CreatorTab = 'overview' | 'products' | 'orders' | 'analytics' | 'payouts';

const SAMPLE_PRODUCT_IMAGES = [
  '/images/prod-ceramic-mug.jpg',
  '/images/prod-clay-earrings.jpg',
  '/images/prod-rainbow-tote.jpg',
  '/images/prod-soy-candle.jpg',
  '/images/prod-memory-journal.jpg',
  '/images/prod-gift-hamper.jpg',
];

const MONTHLY_DEMO_SERIES = [
  { month: 'Jul', revenue: 18400, orders: 14 },
  { month: 'Aug', revenue: 22900, orders: 18 },
  { month: 'Sep', revenue: 26500, orders: 21 },
  { month: 'Oct', revenue: 34200, orders: 27 },
  { month: 'Nov', revenue: 41800, orders: 34 },
  { month: 'Dec', revenue: 38600, orders: 31 },
];

export const CreatorDashboardPage: React.FC = () => {
  const {
    currentUser,
    loginQuickRole,
    creators,
    products,
    orders,
    categories,
    settings,
    addCreatorProduct,
    updateCreatorProduct,
    deleteCreatorProduct,
    updateOrderStatus,
  } = useApp();

  const [tab, setTab] = useState<CreatorTab>('overview');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Product Form State
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pCategory, setPCategory] = useState(categories[0]?.name || 'Home Décor');
  const [pPrice, setPPrice] = useState('950');
  const [pStock, setPStock] = useState('10');
  const [pVariantLabel, setPVariantLabel] = useState('Standard Studio Edition');
  const [pBadge, setPBadge] = useState<ProductBadge>('Handmade');
  const [pImage, setPImage] = useState(SAMPLE_PRODUCT_IMAGES[0]);

  // Scope strictly to the logged-in creator's own studio (or Kavya Menon Studio if previewing as Creator Demo)
  const activeCreator = useMemo(() => {
    if (currentUser?.creatorId) {
      return creators.find((c) => c.id === currentUser.creatorId) || creators[0];
    }
    return creators[0];
  }, [currentUser, creators]);

  const isCreatorAuthorized = currentUser?.role === 'creator';

  const myProducts = useMemo(
    () => products.filter((p) => p.creatorId === activeCreator?.id),
    [products, activeCreator]
  );

  const myOrders = useMemo(
    () =>
      orders.filter((o) =>
        o.items.some((item) => item.creatorId === activeCreator?.id)
      ),
    [orders, activeCreator]
  );

  const myRevenue = useMemo(() => {
    return myOrders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => {
        const creatorItemsSum = o.items
          .filter((i) => i.creatorId === activeCreator?.id)
          .reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
        return sum + creatorItemsSum;
      }, 0);
  }, [myOrders, activeCreator]);

  const pendingOrdersCount = myOrders.filter((o) =>
    ['Order Placed', 'Confirmed', 'Processing'].includes(o.status)
  ).length;

  const openAddModal = () => {
    setEditingProduct(null);
    setPName('');
    setPDesc('');
    setPCategory(categories[0]?.name || 'Home Décor');
    setPPrice('950');
    setPStock('10');
    setPVariantLabel('Standard Studio Edition');
    setPBadge('Handmade');
    setPImage(SAMPLE_PRODUCT_IMAGES[0]);
    setProductModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setPName(product.name);
    setPDesc(product.description);
    setPCategory(product.category);
    setPPrice(String(product.price));
    setPStock(String(product.stock));
    setPVariantLabel(product.variants[0]?.label || 'Standard');
    setPBadge(product.badge || 'Handmade');
    setPImage(product.images[0] || SAMPLE_PRODUCT_IMAGES[0]);
    setProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCreator) return;
    const priceNum = Math.max(50, Number(pPrice) || 500);
    const stockNum = Math.max(0, Number(pStock) || 0);
    if (!pName.trim() || !pDesc.trim()) return;

    if (editingProduct) {
      updateCreatorProduct(editingProduct.id, {
        name: pName.trim(),
        description: pDesc.trim(),
        shortDescription: pDesc.trim().slice(0, 95),
        category: pCategory,
        price: priceNum,
        stock: stockNum,
        badge: pBadge,
        images: [pImage],
        variants: [
          {
            id: editingProduct.variants[0]?.id || `v-${Date.now()}`,
            label: pVariantLabel.trim() || 'Standard',
            stock: stockNum,
          },
        ],
      });
    } else {
      addCreatorProduct({
        name: pName.trim(),
        price: priceNum,
        category: pCategory,
        collections: ['everyday-handmade'],
        creatorId: activeCreator.id,
        creatorName: activeCreator.shopName,
        shortDescription: pDesc.trim().slice(0, 95),
        description: pDesc.trim(),
        handmadeStory: `Crafted in small batches by ${activeCreator.shopName}.`,
        images: [pImage],
        badge: pBadge,
        stock: stockNum,
        variants: [{ id: `v-${Date.now()}`, label: pVariantLabel.trim() || 'Standard', stock: stockNum }],
        specifications: [{ label: 'Crafted By', value: activeCreator.shopName }],
        deliveryEstimate: '4–6 business days (illustrative)',
        isNewArrival: true,
      });
    }
    setProductModalOpen(false);
  };

  const commissionAmt = Math.round((myRevenue * settings.commissionPercent) / 100);
  const netCreatorEarnings = myRevenue - commissionAmt;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Role Gate Banner */}
      {!isCreatorAuthorized && (
        <div className="mb-6 p-4 rounded-2xl bg-[#EEE5F5] border border-[#54264F]/20 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3 text-xs sm:text-sm text-[#54264F]">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p>
              You are viewing the Creator Studio in read-friendly preview mode. Switch to the{' '}
              <strong>Demo Creator Account ({activeCreator?.shopName})</strong> to manage your own
              studio products and orders.
            </p>
          </div>
          <button
            type="button"
            onClick={() => loginQuickRole('creator')}
            className="px-4 py-2 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold hover:bg-[#783D72] cursor-pointer"
          >
            Switch to Demo Creator Role
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#54264F]/10 mb-8">
        <div className="flex items-center gap-4">
          <SafeImage
            src={activeCreator?.avatar}
            alt={activeCreator?.shopName}
            className="w-14 h-14 rounded-2xl object-cover border border-[#54264F]/15"
          />
          <div>
            <span className="text-xs uppercase tracking-[0.16em] text-[#783D72] font-semibold">
              Creator Studio Portal (Scoped Demo Data)
            </span>
            <h1 className="font-serif text-3xl text-[#28232A]">{activeCreator?.shopName}</h1>
          </div>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold hover:bg-[#783D72] cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Creation</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 p-3 rounded-2xl bg-[#FAF1E6] border border-[#54264F]/10 space-y-1">
          {[
            { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
            { id: 'products' as const, label: `My Products (${myProducts.length})`, icon: Package },
            { id: 'orders' as const, label: `Studio Orders (${myOrders.length})`, icon: ShoppingBag },
            { id: 'analytics' as const, label: 'Sales Analytics', icon: BarChart3 },
            { id: 'payouts' as const, label: 'Demo Payouts', icon: Wallet },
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
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Active Creations', value: myProducts.length },
                  { label: 'Studio Orders', value: myOrders.length },
                  { label: 'Pending Fulfillment', value: pendingOrdersCount },
                  { label: 'Demo Studio Revenue', value: formatPrice(myRevenue, settings.currencySymbol) },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="p-5 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10"
                  >
                    <p className="text-xs text-[#5C535F]">{stat.label}</p>
                    <p className="font-serif text-2xl sm:text-3xl text-[#54264F] mt-1">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="p-6 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-serif text-xl text-[#28232A]">
                      6-Month Demo Sales Performance
                    </h2>
                    <p className="text-xs text-[#5C535F]">Sample illustrative figures</p>
                  </div>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={MONTHLY_DEMO_SERIES}>
                      <defs>
                        <linearGradient id="plumGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#54264F" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#54264F" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#54264F15" />
                      <XAxis dataKey="month" stroke="#5C535F" fontSize={12} />
                      <YAxis stroke="#5C535F" fontSize={12} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#54264F"
                        strokeWidth={2.5}
                        fill="url(#plumGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {tab === 'products' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#28232A]">
                  Your Products ({myProducts.length})
                </h2>
                <button
                  type="button"
                  onClick={openAddModal}
                  className="px-4 py-2 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold cursor-pointer"
                >
                  + Add Product
                </button>
              </div>

              <div className="space-y-3">
                {myProducts.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <SafeImage
                        src={p.images[0]}
                        alt={p.name}
                        className="w-16 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-serif text-lg text-[#28232A] truncate">{p.name}</p>
                        <p className="text-xs text-[#5C535F]">
                          {p.category} · {formatPrice(p.price, settings.currencySymbol)} · Stock:{' '}
                          {p.stock}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2.5 py-1 rounded-full bg-[#EEE5F5] text-[#54264F] text-[11px] font-medium capitalize">
                        {p.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        aria-label={`Edit ${p.name}`}
                        className="p-2 rounded-full bg-[#FAF1E6] text-[#54264F] hover:bg-[#EEE5F5] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCreatorProduct(p.id)}
                        aria-label={`Delete ${p.name}`}
                        className="p-2 rounded-full bg-[#FAF1E6] text-[#9E2A45] hover:bg-[#F5DDE6] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-[#28232A]">
                Studio Orders (Fictional Customer Demo Data)
              </h2>
              {myOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-5 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#54264F]">{order.orderNumber}</p>
                      <p className="text-xs text-[#5C535F]">
                        Customer: {order.customerName} · {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <select
                      aria-label={`Update status for ${order.orderNumber}`}
                      value={order.status}
                      onChange={(e) =>
                        updateOrderStatus(
                          order.id,
                          e.target.value as OrderStatus,
                          `Updated by ${activeCreator?.shopName} (Demo)`
                        )
                      }
                      className="px-3.5 py-1.5 rounded-full bg-[#EEE5F5] text-xs font-semibold text-[#54264F] border border-[#54264F]/20"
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
                      ).map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="text-xs text-[#5C535F] pt-2 border-t border-[#54264F]/10">
                    {order.items
                      .filter((i) => i.creatorId === activeCreator?.id)
                      .map((i) => `${i.productName} × ${i.quantity}`)
                      .join(', ')}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'analytics' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 space-y-4">
                <h2 className="font-serif text-2xl text-[#28232A]">
                  Best-Selling Studio Creations (Demo)
                </h2>
                <div className="space-y-3">
                  {[...myProducts]
                    .sort((a, b) => b.salesCount - a.salesCount)
                    .map((p) => (
                      <div key={p.id} className="flex items-center justify-between text-sm">
                        <span className="text-[#28232A] font-medium">{p.name}</span>
                        <span className="text-xs font-semibold text-[#54264F]">
                          {p.salesCount} demo units
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'payouts' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-[#EEE5F5] text-xs text-[#54264F]">
                <strong>Demo Payout Notice:</strong> Commission and payout calculations below are
                illustrative demonstration figures. No real payouts are initiated.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10">
                  <p className="text-xs text-[#5C535F]">Gross Demo Sales</p>
                  <p className="font-serif text-2xl text-[#28232A] mt-1">
                    {formatPrice(myRevenue, settings.currencySymbol)}
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10">
                  <p className="text-xs text-[#5C535F]">
                    Platform Commission ({settings.commissionPercent}%)
                  </p>
                  <p className="font-serif text-2xl text-[#783D72] mt-1">
                    -{formatPrice(commissionAmt, settings.currencySymbol)}
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10">
                  <p className="text-xs text-[#5C535F]">Net Demo Creator Earnings</p>
                  <p className="font-serif text-2xl text-[#586B51] mt-1">
                    {formatPrice(netCreatorEarnings, settings.currencySymbol)}
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/10 space-y-3">
                <h2 className="font-serif text-xl text-[#28232A]">Illustrative Payout History</h2>
                {[
                  { id: 'PAY-DEMO-11', date: '2026-11-30', amount: 14820, status: 'Settled (Demo)' },
                  { id: 'PAY-DEMO-10', date: '2026-10-31', amount: 11450, status: 'Settled (Demo)' },
                ].map((row) => (
                  <div
                    key={row.id}
                    className="flex items-center justify-between text-sm py-2 border-b border-[#54264F]/10"
                  >
                    <div>
                      <p className="font-medium text-[#28232A]">{row.id}</p>
                      <p className="text-xs text-[#5C535F]">{formatDate(row.date)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-[#54264F]">
                        {formatPrice(row.amount, settings.currencySymbol)}
                      </p>
                      <p className="text-[11px] text-[#586B51]">{row.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={editingProduct ? 'Edit Creation' : 'Add New Handmade Creation'}
      >
        <form onSubmit={handleSaveProduct} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#5C535F] mb-1">Product Title *</label>
            <input
              type="text"
              required
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              placeholder="e.g. Hand-glazed Lavender Teacup"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C535F] mb-1">Description *</label>
            <textarea
              rows={3}
              required
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
              placeholder="Materials, dimensions, and craft story..."
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#5C535F] mb-1">Category</label>
              <select
                value={pCategory}
                onChange={(e) => setPCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C535F] mb-1">Price (₹)</label>
              <input
                type="number"
                min={50}
                value={pPrice}
                onChange={(e) => setPPrice(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C535F] mb-1">Stock Qty</label>
              <input
                type="number"
                min={0}
                value={pStock}
                onChange={(e) => setPStock(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#5C535F] mb-1">Variant Label</label>
              <input
                type="text"
                value={pVariantLabel}
                onChange={(e) => setPVariantLabel(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C535F] mb-1">Badge</label>
              <select
                value={pBadge}
                onChange={(e) => setPBadge(e.target.value as ProductBadge)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm"
              >
                {(['Handmade', 'New Arrival', 'Best Seller', 'Pride Edit', 'Small Batch'] as ProductBadge[]).map(
                  (b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[#5C535F] mb-2">Choose Studio Image (Demo)</p>
            <div className="grid grid-cols-6 gap-2">
              {SAMPLE_PRODUCT_IMAGES.map((img) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setPImage(img)}
                  className={`aspect-square rounded-lg overflow-hidden border-2 cursor-pointer ${
                    pImage === img ? 'border-[#54264F]' : 'border-transparent opacity-70'
                  }`}
                >
                  <SafeImage src={img} alt="Product preview" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setProductModalOpen(false)}
              className="px-5 py-2.5 rounded-full border border-[#54264F]/25 text-xs font-semibold text-[#54264F] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-xs font-semibold hover:bg-[#783D72] cursor-pointer"
            >
              {editingProduct ? 'Save Changes' : 'Publish Creation'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
