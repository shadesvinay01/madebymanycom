import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import type {
  Address,
  AppNotification,
  CartItem,
  Category,
  Collection,
  Coupon,
  CreatorApplication,
  CreatorProfile,
  DemoUser,
  Order,
  OrderStatus,
  Product,
  ProductApprovalStatus,
  Review,
  StorefrontSettings,
} from '../types';
import { CATEGORIES, COLLECTIONS } from '../data/categoriesAndCollections';
import { INITIAL_PRODUCTS } from '../data/products';
import { INITIAL_APPLICATIONS, INITIAL_CREATORS } from '../data/creators';
import { INITIAL_COUPONS, INITIAL_REVIEWS } from '../data/couponsAndReviews';
import {
  DEMO_USERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_SETTINGS,
} from '../data/ordersAndUsers';
import { ToastContainer, type ToastMessage } from '../components/ui/Toast';
import { loadFromStorage, saveToStorage } from '../utils/storage';
import { generateDemoOrderNumber, slugify } from '../utils/format';

interface AppContextValue {
  // Data
  categories: Category[];
  collections: Collection[];
  products: Product[];
  creators: CreatorProfile[];
  applications: CreatorApplication[];
  reviews: Review[];
  coupons: Coupon[];
  orders: Order[];
  notifications: AppNotification[];
  settings: StorefrontSettings;

  // Auth / User
  currentUser: DemoUser | null;
  demoUsers: DemoUser[];
  loginDemoUser: (email: string, password?: string) => { ok: boolean; message: string; user?: DemoUser };
  loginQuickRole: (role: 'customer' | 'creator' | 'admin') => void;
  registerDemoUser: (payload: { fullName: string; email: string; password: string }) => {
    ok: boolean;
    message: string;
  };
  logoutDemoUser: () => void;
  updateProfile: (payload: { fullName: string; phone?: string }) => void;
  saveAddress: (address: Omit<Address, 'id'> & { id?: string }) => void;
  deleteAddress: (id: string) => void;
  toggleFollowCreator: (creatorId: string) => void;

  // Cart & Checkout
  cart: CartItem[];
  cartDetailed: Array<CartItem & { product: Product; unitPrice: number }>;
  cartCount: number;
  cartSubtotal: number;
  appliedCoupon: Coupon | null;
  cartDiscount: number;
  addToCart: (productId: string, quantity?: number, variantId?: string) => boolean;
  removeFromCart: (productId: string, variantId?: string) => void;
  updateCartQuantity: (productId: string, quantity: number, variantId?: string) => void;
  changeCartVariant: (productId: string, oldVariantId: string | undefined, newVariantId: string) => void;
  clearCart: () => void;
  applyCouponCode: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string, productName?: string) => void;
  moveWishlistToCart: (productId: string) => void;

  // Discovery / Search / Newsletter
  recentlyViewed: string[];
  trackProductView: (productId: string) => void;
  recentSearches: string[];
  addSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  subscribeNewsletter: (email: string) => { ok: boolean; status: 'success' | 'duplicate' | 'invalid'; message: string };

  // Orders
  placeDemoOrder: (payload: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: Address;
    deliveryMethod: 'standard' | 'express';
    paymentMethod: 'upi' | 'card' | 'cod' | 'wallet';
    simulateFailure?: boolean;
  }) => { ok: boolean; order?: Order; message: string };
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  cancelDemoOrder: (orderId: string) => { ok: boolean; message: string };

  // Creator Onboarding & Dashboard
  submitCreatorApplication: (
    payload: Omit<CreatorApplication, 'id' | 'status' | 'submittedAt'>
  ) => CreatorApplication;
  addCreatorProduct: (
    payload: Omit<Product, 'id' | 'slug' | 'rating' | 'reviewCount' | 'createdAt' | 'salesCount' | 'status'>
  ) => Product;
  updateCreatorProduct: (productId: string, updates: Partial<Product>) => void;
  deleteCreatorProduct: (productId: string) => void;

  // Admin Operations
  reviewCreatorApplication: (
    applicationId: string,
    decision: CreatorApplication['status'],
    notes?: string
  ) => void;
  updateCreatorStatus: (creatorId: string, status: CreatorProfile['status']) => void;
  toggleCreatorHighlight: (creatorId: string) => void;
  updateProductApproval: (productId: string, status: ProductApprovalStatus) => void;
  toggleFeaturedProduct: (productId: string) => void;
  upsertCoupon: (coupon: Coupon) => void;
  toggleCouponActive: (code: string) => void;
  updateStorefrontSettings: (updates: Partial<StorefrontSettings>) => void;

  // Reviews & Notifications & Toasts
  addProductReview: (payload: { productId: string; productName: string; rating: number; comment: string }) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() =>
    loadFromStorage('products', INITIAL_PRODUCTS)
  );
  const [creators, setCreators] = useState<CreatorProfile[]>(() =>
    loadFromStorage('creators', INITIAL_CREATORS)
  );
  const [applications, setApplications] = useState<CreatorApplication[]>(() =>
    loadFromStorage('applications', INITIAL_APPLICATIONS)
  );
  const [reviews, setReviews] = useState<Review[]>(() =>
    loadFromStorage('reviews', INITIAL_REVIEWS)
  );
  const [coupons, setCoupons] = useState<Coupon[]>(() =>
    loadFromStorage('coupons', INITIAL_COUPONS)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadFromStorage('orders', INITIAL_ORDERS)
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    loadFromStorage('notifications', INITIAL_NOTIFICATIONS)
  );
  const [settings, setSettings] = useState<StorefrontSettings>(() =>
    loadFromStorage('settings', INITIAL_SETTINGS)
  );

  const [demoUsers, setDemoUsers] = useState<DemoUser[]>(() =>
    loadFromStorage('demo_users', DEMO_USERS)
  );
  const [currentUserId, setCurrentUserId] = useState<string | null>(() =>
    loadFromStorage('current_user_id', 'user-customer-1')
  );

  const [cart, setCart] = useState<CartItem[]>(() => loadFromStorage('cart', []));
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(() =>
    loadFromStorage('applied_coupon', null)
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    loadFromStorage('wishlist', ['prod-3', 'prod-4'])
  );
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    loadFromStorage('recently_viewed', ['prod-1', 'prod-6'])
  );
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    loadFromStorage('recent_searches', ['Clay earrings', 'Soy candle', 'Pride tote'])
  );
  const [newsletterEmails, setNewsletterEmails] = useState<string[]>(() =>
    loadFromStorage('newsletter_emails', ['stories@madebymany.example'])
  );

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist demo state to localStorage
  useEffect(() => saveToStorage('products', products), [products]);
  useEffect(() => saveToStorage('creators', creators), [creators]);
  useEffect(() => saveToStorage('applications', applications), [applications]);
  useEffect(() => saveToStorage('reviews', reviews), [reviews]);
  useEffect(() => saveToStorage('coupons', coupons), [coupons]);
  useEffect(() => saveToStorage('orders', orders), [orders]);
  useEffect(() => saveToStorage('notifications', notifications), [notifications]);
  useEffect(() => saveToStorage('settings', settings), [settings]);
  useEffect(() => saveToStorage('demo_users', demoUsers), [demoUsers]);
  useEffect(() => saveToStorage('current_user_id', currentUserId), [currentUserId]);
  useEffect(() => saveToStorage('cart', cart), [cart]);
  useEffect(() => saveToStorage('applied_coupon', appliedCouponCode), [appliedCouponCode]);
  useEffect(() => saveToStorage('wishlist', wishlist), [wishlist]);
  useEffect(() => saveToStorage('recently_viewed', recentlyViewed), [recentlyViewed]);
  useEffect(() => saveToStorage('recent_searches', recentSearches), [recentSearches]);
  useEffect(() => saveToStorage('newsletter_emails', newsletterEmails), [newsletterEmails]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const currentUser = useMemo(
    () => demoUsers.find((u) => u.id === currentUserId) ?? null,
    [demoUsers, currentUserId]
  );

  const loginDemoUser = useCallback(
    (email: string, password?: string) => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || (password !== undefined && password.trim().length < 4)) {
        return { ok: false, message: 'Please enter a valid email and at least 4 characters for the demo password.' };
      }
      const match = demoUsers.find((u) => u.email.toLowerCase() === normalized);
      if (!match) {
        return {
          ok: false,
          message: 'No demo account matched that email. Try a quick-select demo role or sign up.',
        };
      }
      setCurrentUserId(match.id);
      showToast({
        type: 'success',
        title: `Signed in as ${match.fullName}`,
        description: `Active demo role: ${match.role.toUpperCase()}`,
      });
      return { ok: true, message: 'Signed in to demo account.', user: match };
    },
    [demoUsers, showToast]
  );

  const loginQuickRole = useCallback(
    (role: 'customer' | 'creator' | 'admin') => {
      const target = demoUsers.find((u) => u.role === role);
      if (!target) return;
      setCurrentUserId(target.id);
      showToast({
        type: 'success',
        title: `Switched to ${target.fullName}`,
        description: `Exploring prototype as ${role}.`,
      });
    },
    [demoUsers, showToast]
  );

  const registerDemoUser = useCallback(
    (payload: { fullName: string; email: string; password: string }) => {
      const normalized = payload.email.trim().toLowerCase();
      if (demoUsers.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, message: 'An account with this email already exists in the demo dataset.' };
      }
      const newUser: DemoUser = {
        id: `user-${Date.now()}`,
        fullName: payload.fullName.trim(),
        email: normalized,
        role: 'customer',
        addresses: [],
        followedCreatorIds: [],
        isDemoAccount: true,
      };
      setDemoUsers((prev) => [...prev, newUser]);
      setCurrentUserId(newUser.id);
      showToast({
        type: 'success',
        title: 'Demo account created',
        description: `Welcome to MADE BY MANY, ${newUser.fullName}!`,
      });
      return { ok: true, message: 'Demo registration successful.' };
    },
    [demoUsers, showToast]
  );

  const logoutDemoUser = useCallback(() => {
    setCurrentUserId(null);
    showToast({ type: 'info', title: 'Signed out', description: 'You are now browsing as a guest.' });
  }, [showToast]);

  const updateProfile = useCallback(
    (payload: { fullName: string; phone?: string }) => {
      if (!currentUser) return;
      setDemoUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id
            ? { ...u, fullName: payload.fullName.trim(), phone: payload.phone?.trim() }
            : u
        )
      );
      showToast({ type: 'success', title: 'Profile updated', description: 'Demo profile saved locally.' });
    },
    [currentUser, showToast]
  );

  const saveAddress = useCallback(
    (address: Omit<Address, 'id'> & { id?: string }) => {
      if (!currentUser) return;
      const addrId = address.id || `addr-${Date.now()}`;
      setDemoUsers((prev) =>
        prev.map((u) => {
          if (u.id !== currentUser.id) return u;
          const existing = u.addresses.filter((a) => a.id !== addrId);
          const normalized = address.isDefault
            ? existing.map((a) => ({ ...a, isDefault: false }))
            : existing;
          return {
            ...u,
            addresses: [...normalized, { ...address, id: addrId }],
          };
        })
      );
      showToast({ type: 'success', title: 'Address saved' });
    },
    [currentUser, showToast]
  );

  const deleteAddress = useCallback(
    (id: string) => {
      if (!currentUser) return;
      setDemoUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id ? { ...u, addresses: u.addresses.filter((a) => a.id !== id) } : u
        )
      );
      showToast({ type: 'info', title: 'Address removed' });
    },
    [currentUser, showToast]
  );

  const toggleFollowCreator = useCallback(
    (creatorId: string) => {
      if (!currentUser) {
        showToast({ type: 'info', title: 'Sign in to follow creators', description: 'Use any demo account in Login.' });
        return;
      }
      const alreadyFollowing = currentUser.followedCreatorIds.includes(creatorId);
      setDemoUsers((prev) =>
        prev.map((u) => {
          if (u.id !== currentUser.id) return u;
          return {
            ...u,
            followedCreatorIds: alreadyFollowing
              ? u.followedCreatorIds.filter((id) => id !== creatorId)
              : [...u.followedCreatorIds, creatorId],
          };
        })
      );
      setCreators((prev) =>
        prev.map((c) =>
          c.id === creatorId
            ? { ...c, followersCount: Math.max(0, c.followersCount + (alreadyFollowing ? -1 : 1)) }
            : c
        )
      );
      showToast({
        type: 'success',
        title: alreadyFollowing ? 'Unfollowed creator' : 'Following creator',
      });
    },
    [currentUser, showToast]
  );

  // Cart calculations
  const cartDetailed = useMemo(() => {
    const list: Array<CartItem & { product: Product; unitPrice: number }> = [];
    for (const item of cart) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) continue;
      const variant = product.variants.find((v) => v.id === item.variantId) || product.variants[0];
      const base = product.salePrice ?? product.price;
      const unitPrice = Math.max(0, base + (variant?.priceDelta ?? 0));
      list.push({
        ...item,
        variantLabel: item.variantLabel || variant?.label,
        product,
        unitPrice,
      });
    }
    return list;
  }, [cart, products]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const cartSubtotal = useMemo(
    () => cartDetailed.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cartDetailed]
  );

  const appliedCoupon = useMemo(
    () => coupons.find((c) => c.code.toUpperCase() === appliedCouponCode?.toUpperCase() && c.active) ?? null,
    [coupons, appliedCouponCode]
  );

  const cartDiscount = useMemo(() => {
    if (!appliedCoupon || cartSubtotal < appliedCoupon.minOrder) return 0;
    if (appliedCoupon.type === 'percentage') {
      return Math.round((cartSubtotal * appliedCoupon.value) / 100);
    }
    return Math.min(cartSubtotal, appliedCoupon.value);
  }, [appliedCoupon, cartSubtotal]);

  const addToCart = useCallback(
    (productId: string, quantity = 1, variantId?: string) => {
      const product = products.find((p) => p.id === productId);
      if (!product || product.status !== 'approved') return false;
      const chosenVariant = product.variants.find((v) => v.id === variantId) || product.variants[0];
      const maxStock = chosenVariant ? chosenVariant.stock : product.stock;

      if (maxStock <= 0 || quantity <= 0) {
        showToast({ type: 'error', title: 'Unavailable', description: 'This item or variant is out of stock.' });
        return false;
      }

      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === productId && i.variantId === chosenVariant?.id
        );
        if (idx >= 0) {
          const updated = [...prev];
          const nextQty = Math.min(maxStock, updated[idx].quantity + quantity);
          updated[idx] = { ...updated[idx], quantity: nextQty };
          return updated;
        }
        return [
          ...prev,
          {
            productId,
            variantId: chosenVariant?.id,
            variantLabel: chosenVariant?.label,
            quantity: Math.min(maxStock, quantity),
            addedAt: new Date().toISOString(),
          },
        ];
      });

      showToast({
        type: 'success',
        title: 'Added to bag',
        description: `${product.name}${chosenVariant ? ` — ${chosenVariant.label}` : ''}`,
      });
      setIsCartDrawerOpen(true);
      return true;
    },
    [products, showToast]
  );

  const removeFromCart = useCallback((productId: string, variantId?: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantId === variantId))
    );
  }, []);

  const updateCartQuantity = useCallback(
    (productId: string, quantity: number, variantId?: string) => {
      if (quantity <= 0) {
        removeFromCart(productId, variantId);
        return;
      }
      const product = products.find((p) => p.id === productId);
      const variant = product?.variants.find((v) => v.id === variantId);
      const maxStock = variant ? variant.stock : product?.stock ?? 99;

      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity: Math.min(maxStock, quantity) }
            : item
        )
      );
    },
    [products, removeFromCart]
  );

  const changeCartVariant = useCallback(
    (productId: string, oldVariantId: string | undefined, newVariantId: string) => {
      const product = products.find((p) => p.id === productId);
      const newVariant = product?.variants.find((v) => v.id === newVariantId);
      if (!product || !newVariant || newVariant.stock <= 0) return;

      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId && item.variantId === oldVariantId
            ? {
                ...item,
                variantId: newVariant.id,
                variantLabel: newVariant.label,
                quantity: Math.min(item.quantity, newVariant.stock),
              }
            : item
        )
      );
      showToast({ type: 'info', title: 'Variant updated', description: newVariant.label });
    },
    [products, showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCouponCode(null);
  }, []);

  const applyCouponCode = useCallback(
    (rawCode: string) => {
      const code = rawCode.trim().toUpperCase();
      if (!code) return { ok: false, message: 'Enter a promo code.' };
      const match = coupons.find((c) => c.code.toUpperCase() === code);
      if (!match) return { ok: false, message: 'Invalid demo promo code. Try WELCOME10, MAKERLOVE, or PRIDE15.' };
      if (!match.active) return { ok: false, message: 'This promo code is currently disabled.' };
      if (cartSubtotal < match.minOrder) {
        return {
          ok: false,
          message: `Minimum subtotal of ₹${match.minOrder.toLocaleString('en-IN')} required for ${match.code}.`,
        };
      }
      setAppliedCouponCode(match.code);
      showToast({ type: 'success', title: `Coupon ${match.code} applied`, description: match.description });
      return { ok: true, message: `Coupon ${match.code} applied!` };
    },
    [coupons, cartSubtotal, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCouponCode(null);
    showToast({ type: 'info', title: 'Coupon removed' });
  }, [showToast]);

  const toggleWishlist = useCallback(
    (productId: string, productName?: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast({
          type: exists ? 'info' : 'success',
          title: exists ? 'Removed from wishlist' : 'Saved to wishlist',
          description: productName,
        });
        return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      });
    },
    [showToast]
  );

  const moveWishlistToCart = useCallback(
    (productId: string) => {
      const ok = addToCart(productId, 1);
      if (ok) {
        setWishlist((prev) => prev.filter((id) => id !== productId));
      }
    },
    [addToCart]
  );

  const trackProductView = useCallback((productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 8));
  }, []);

  const addSearchHistory = useCallback((query: string) => {
    const clean = query.trim();
    if (!clean) return;
    setRecentSearches((prev) =>
      [clean, ...prev.filter((q) => q.toLowerCase() !== clean.toLowerCase())].slice(0, 6)
    );
  }, []);

  const clearSearchHistory = useCallback(() => setRecentSearches([]), []);

  const subscribeNewsletter = useCallback(
    (email: string) => {
      const clean = email.trim().toLowerCase();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(clean)) {
        return {
          ok: false,
          status: 'invalid' as const,
          message: 'Please enter a valid email address.',
        };
      }
      if (newsletterEmails.includes(clean)) {
        return {
          ok: false,
          status: 'duplicate' as const,
          message: 'This email is already subscribed to our community stories.',
        };
      }
      setNewsletterEmails((prev) => [...prev, clean]);
      showToast({
        type: 'success',
        title: 'Welcome to our journal!',
        description: 'Demo newsletter subscription saved locally.',
      });
      return {
        ok: true,
        status: 'success' as const,
        message: 'Thank you for joining! You will receive new artisan drops & stories.',
      };
    },
    [newsletterEmails, showToast]
  );

  const placeDemoOrder: AppContextValue['placeDemoOrder'] = useCallback(
    ({
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      deliveryMethod,
      paymentMethod,
      simulateFailure,
    }) => {
      if (cartDetailed.length === 0) {
        return { ok: false, message: 'Your shopping bag is empty.' };
      }
      if (simulateFailure) {
        return {
          ok: false,
          message: 'Simulated payment failure triggered for demo testing. No real charge was attempted.',
        };
      }

      const shippingFee =
        deliveryMethod === 'express'
          ? settings.expressShippingFee
          : cartSubtotal >= settings.freeShippingThreshold
            ? 0
            : settings.standardShippingFee;
      const taxable = Math.max(0, cartSubtotal - cartDiscount);
      const illustrativeTax = Math.round(taxable * 0.05);
      const total = taxable + shippingFee + illustrativeTax;
      const now = new Date().toISOString();

      const estDays = deliveryMethod === 'express' ? 2 : 5;
      const estDate = new Date(Date.now() + estDays * 86400000).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });

      const order: Order = {
        id: `ord-${Date.now()}`,
        orderNumber: generateDemoOrderNumber(),
        userId: currentUser?.id || 'guest-demo',
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        deliveryMethod,
        paymentMethod,
        items: cartDetailed.map((item) => ({
          productId: item.product.id,
          productName: item.product.name,
          productImage: item.product.images[0],
          creatorId: item.product.creatorId,
          creatorName: item.product.creatorName,
          variantLabel: item.variantLabel,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
        subtotal: cartSubtotal,
        discount: cartDiscount,
        couponCode: appliedCoupon?.code,
        shippingFee,
        illustrativeTax,
        total,
        status: 'Order Placed',
        estimatedDelivery: `${estDate} (Illustrative Demo Date)`,
        createdAt: now,
        isDemoOrder: true,
        timeline: [
          {
            status: 'Order Placed',
            timestamp: now,
            note: `Simulated checkout completed via ${paymentMethod.toUpperCase()} (Demo).`,
          },
        ],
      };

      setOrders((prev) => [order, ...prev]);

      // Decrement demo stock & increment sales count
      setProducts((prev) =>
        prev.map((p) => {
          const orderedItems = cartDetailed.filter((ci) => ci.productId === p.id);
          if (orderedItems.length === 0) return p;
          const totalOrdered = orderedItems.reduce((acc, ci) => acc + ci.quantity, 0);
          return {
            ...p,
            stock: Math.max(0, p.stock - totalOrdered),
            salesCount: p.salesCount + totalOrdered,
            variants: p.variants.map((v) => {
              const matching = orderedItems.find((ci) => ci.variantId === v.id);
              return matching ? { ...v, stock: Math.max(0, v.stock - matching.quantity) } : v;
            }),
          };
        })
      );

      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: `Demo Order ${order.orderNumber} Placed`,
          message: `Thank you for exploring MADE BY MANY. View your illustrative order timeline anytime.`,
          date: now.slice(0, 10),
          read: false,
          link: `/account/orders/${order.id}`,
        },
        ...prev,
      ]);

      clearCart();
      showToast({
        type: 'success',
        title: 'Demo Order Confirmed',
        description: `Order ${order.orderNumber} recorded locally.`,
      });

      return { ok: true, order, message: 'Demo order placed successfully.' };
    },
    [
      cartDetailed,
      settings,
      cartSubtotal,
      cartDiscount,
      currentUser,
      appliedCoupon,
      clearCart,
      showToast,
    ]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus, note?: string) => {
      const now = new Date().toISOString();
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          return {
            ...o,
            status,
            timeline: [
              ...o.timeline,
              {
                status,
                timestamp: now,
                note: note || `Status updated to ${status} (Demo).`,
              },
            ],
          };
        })
      );
      showToast({ type: 'success', title: 'Order status updated', description: status });
    },
    [showToast]
  );

  const cancelDemoOrder = useCallback(
    (orderId: string) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target) return { ok: false, message: 'Order not found.' };
      if (!['Order Placed', 'Confirmed', 'Processing'].includes(target.status)) {
        return {
          ok: false,
          message: 'Orders already shipped or delivered cannot be cancelled.',
        };
      }
      updateOrderStatus(orderId, 'Cancelled', 'Cancelled by customer in demo dashboard.');
      return { ok: true, message: 'Demo order cancelled.' };
    },
    [orders, updateOrderStatus]
  );

  const submitCreatorApplication: AppContextValue['submitCreatorApplication'] = useCallback(
    (payload) => {
      const app: CreatorApplication = {
        ...payload,
        id: `app-${Date.now()}`,
        status: 'Submitted',
        submittedAt: new Date().toISOString(),
      };
      setApplications((prev) => [app, ...prev]);
      showToast({
        type: 'success',
        title: 'Creator application submitted',
        description: 'You can also review it from the Admin Demo Dashboard.',
      });
      return app;
    },
    [showToast]
  );

  const addCreatorProduct: AppContextValue['addCreatorProduct'] = useCallback(
    (payload) => {
      const id = `prod-${Date.now()}`;
      const newProduct: Product = {
        ...payload,
        id,
        slug: `${slugify(payload.name)}-${id.slice(-4)}`,
        rating: 5.0,
        reviewCount: 0,
        status: 'approved',
        createdAt: new Date().toISOString().slice(0, 10),
        salesCount: 0,
      };
      setProducts((prev) => [newProduct, ...prev]);
      showToast({ type: 'success', title: 'Product published', description: newProduct.name });
      return newProduct;
    },
    [showToast]
  );

  const updateCreatorProduct = useCallback(
    (productId: string, updates: Partial<Product>) => {
      setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, ...updates } : p)));
      showToast({ type: 'success', title: 'Product updated' });
    },
    [showToast]
  );

  const deleteCreatorProduct = useCallback(
    (productId: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      showToast({ type: 'info', title: 'Product deleted from demo catalog' });
    },
    [showToast]
  );

  const reviewCreatorApplication = useCallback(
    (applicationId: string, decision: CreatorApplication['status'], notes?: string) => {
      const target = applications.find((a) => a.id === applicationId);
      setApplications((prev) =>
        prev.map((a) =>
          a.id === applicationId ? { ...a, status: decision, reviewNotes: notes } : a
        )
      );

      if (decision === 'Approved' && target) {
        const exists = creators.some(
          (c) => c.shopName.toLowerCase() === target.shopName.toLowerCase()
        );
        if (!exists) {
          const newCreator: CreatorProfile = {
            id: `creator-${Date.now()}`,
            slug: slugify(target.shopName),
            name: `${target.fullName} (Demo Creator)`,
            shopName: target.shopName,
            tagline: target.craftDescription.slice(0, 85),
            shortBio: target.craftDescription,
            story: target.story,
            location: target.location,
            shareLocationPublicly: Boolean(target.location),
            speciality: target.categories[0] || 'Handmade Craft',
            categories: target.categories,
            avatar: target.sampleImages[0] || '/images/creator-1.jpg',
            coverImage: target.sampleImages[1] || '/images/story-craft.jpg',
            socialLinks: target.portfolioUrl ? { website: target.portfolioUrl } : undefined,
            joinedDate: new Date().toISOString().slice(0, 10),
            followersCount: 1,
            status: 'approved',
            isHighlighted: true,
          };
          setCreators((prev) => [newCreator, ...prev]);
        }
      }
      showToast({ type: 'success', title: `Application ${decision}` });
    },
    [applications, creators, showToast]
  );

  const updateCreatorStatus = useCallback(
    (creatorId: string, status: CreatorProfile['status']) => {
      setCreators((prev) => prev.map((c) => (c.id === creatorId ? { ...c, status } : c)));
      showToast({ type: 'info', title: `Creator marked as ${status}` });
    },
    [showToast]
  );

  const toggleCreatorHighlight = useCallback(
    (creatorId: string) => {
      setCreators((prev) =>
        prev.map((c) => (c.id === creatorId ? { ...c, isHighlighted: !c.isHighlighted } : c))
      );
      showToast({ type: 'success', title: 'Updated creator spotlight' });
    },
    [showToast]
  );

  const updateProductApproval = useCallback(
    (productId: string, status: ProductApprovalStatus) => {
      setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, status } : p)));
      showToast({ type: 'info', title: `Listing ${status}` });
    },
    [showToast]
  );

  const toggleFeaturedProduct = useCallback(
    (productId: string) => {
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, isFeatured: !p.isFeatured } : p))
      );
      showToast({ type: 'success', title: 'Homepage featured selection updated' });
    },
    [showToast]
  );

  const upsertCoupon = useCallback(
    (coupon: Coupon) => {
      setCoupons((prev) => {
        const idx = prev.findIndex((c) => c.code.toUpperCase() === coupon.code.toUpperCase());
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...coupon, code: coupon.code.toUpperCase() };
          return next;
        }
        return [{ ...coupon, code: coupon.code.toUpperCase() }, ...prev];
      });
      showToast({ type: 'success', title: `Coupon ${coupon.code.toUpperCase()} saved` });
    },
    [showToast]
  );

  const toggleCouponActive = useCallback(
    (code: string) => {
      setCoupons((prev) =>
        prev.map((c) => (c.code === code ? { ...c, active: !c.active } : c))
      );
      showToast({ type: 'info', title: `Coupon ${code} toggled` });
    },
    [showToast]
  );

  const updateStorefrontSettings = useCallback(
    (updates: Partial<StorefrontSettings>) => {
      setSettings((prev) => ({ ...prev, ...updates }));
      showToast({ type: 'success', title: 'Storefront settings updated' });
    },
    [showToast]
  );

  const addProductReview = useCallback(
    (payload: { productId: string; productName: string; rating: number; comment: string }) => {
      const review: Review = {
        id: `rev-${Date.now()}`,
        productId: payload.productId,
        productName: payload.productName,
        customerName: currentUser?.fullName || 'Guest Reviewer (Demo)',
        rating: payload.rating,
        comment: payload.comment.trim(),
        date: new Date().toISOString().slice(0, 10),
        isSample: true,
        verifiedDemoPurchase: Boolean(currentUser),
      };
      setReviews((prev) => [review, ...prev]);
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== payload.productId) return p;
          const total = p.rating * p.reviewCount + payload.rating;
          const nextCount = p.reviewCount + 1;
          return {
            ...p,
            reviewCount: nextCount,
            rating: Number((total / nextCount).toFixed(1)),
          };
        })
      );
      showToast({ type: 'success', title: 'Thank you for your review!' });
    },
    [currentUser, showToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const value: AppContextValue = {
    categories: CATEGORIES,
    collections: COLLECTIONS,
    products,
    creators,
    applications,
    reviews,
    coupons,
    orders,
    notifications,
    settings,
    currentUser,
    demoUsers,
    loginDemoUser,
    loginQuickRole,
    registerDemoUser,
    logoutDemoUser,
    updateProfile,
    saveAddress,
    deleteAddress,
    toggleFollowCreator,
    cart,
    cartDetailed,
    cartCount,
    cartSubtotal,
    appliedCoupon,
    cartDiscount,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    changeCartVariant,
    clearCart,
    applyCouponCode,
    removeCoupon,
    isCartDrawerOpen,
    openCartDrawer: () => setIsCartDrawerOpen(true),
    closeCartDrawer: () => setIsCartDrawerOpen(false),
    wishlist,
    toggleWishlist,
    moveWishlistToCart,
    recentlyViewed,
    trackProductView,
    recentSearches,
    addSearchHistory,
    clearSearchHistory,
    isSearchOpen,
    openSearch: () => setIsSearchOpen(true),
    closeSearch: () => setIsSearchOpen(false),
    subscribeNewsletter,
    placeDemoOrder,
    updateOrderStatus,
    cancelDemoOrder,
    submitCreatorApplication,
    addCreatorProduct,
    updateCreatorProduct,
    deleteCreatorProduct,
    reviewCreatorApplication,
    updateCreatorStatus,
    toggleCreatorHighlight,
    updateProductApproval,
    toggleFeaturedProduct,
    upsertCoupon,
    toggleCouponActive,
    updateStorefrontSettings,
    addProductReview,
    markNotificationRead,
    markAllNotificationsRead,
    showToast,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
