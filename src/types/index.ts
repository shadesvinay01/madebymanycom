export type UserRole = 'customer' | 'creator' | 'admin';

export type OrderStatus =
  | 'Order Placed'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type ProductBadge = 'Handmade' | 'Best Seller' | 'New Arrival' | 'Pride Edit' | 'Small Batch';

export type ProductApprovalStatus = 'approved' | 'pending' | 'rejected';

export interface ProductVariant {
  id: string;
  label: string;
  colorHex?: string;
  size?: string;
  stock: number;
  priceDelta?: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  price: number;
  salePrice?: number;
  category: string;
  collections: string[];
  creatorId: string;
  creatorName: string;
  shortDescription: string;
  description: string;
  handmadeStory: string;
  images: string[];
  badge?: ProductBadge;
  rating: number;
  reviewCount: number;
  stock: number;
  variants: ProductVariant[];
  specifications: { label: string; value: string }[];
  deliveryEstimate: string;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  status: ProductApprovalStatus;
  createdAt: string;
  salesCount: number;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  itemCountLabel: string;
}

export interface Collection {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  accentColor: string;
}

export interface CreatorProfile {
  id: string;
  slug: string;
  name: string;
  shopName: string;
  tagline: string;
  shortBio: string;
  story: string;
  inspiration?: string;
  location?: string;
  shareLocationPublicly: boolean;
  identityNote?: string;
  speciality: string;
  categories: string[];
  avatar: string;
  coverImage: string;
  socialLinks?: {
    instagram?: string;
    pinterest?: string;
    website?: string;
  };
  joinedDate: string;
  followersCount: number;
  status: 'approved' | 'pending' | 'rejected' | 'suspended';
  isHighlighted?: boolean;
}

export interface CreatorApplication {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  shopName: string;
  categories: string[];
  craftDescription: string;
  story: string;
  portfolioUrl?: string;
  location?: string;
  sampleImages: string[];
  agreedTerms: boolean;
  status: 'Submitted' | 'Under Review' | 'Approved' | 'Changes Requested' | 'Rejected';
  submittedAt: string;
  reviewNotes?: string;
}

export interface Review {
  id: string;
  productId?: string;
  productName: string;
  customerName: string;
  customerAvatar?: string;
  rating: number;
  comment: string;
  date: string;
  isSample: boolean;
  verifiedDemoPurchase: boolean;
}

export interface CartItem {
  productId: string;
  variantId?: string;
  variantLabel?: string;
  quantity: number;
  addedAt: string;
}

export interface Coupon {
  code: string;
  description: string;
  type: 'percentage' | 'flat';
  value: number;
  minOrder: number;
  active: boolean;
  expiresAt: string;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface DemoUser {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: UserRole;
  creatorId?: string;
  avatar?: string;
  addresses: Address[];
  followedCreatorIds: string[];
  isDemoAccount?: boolean;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  creatorId: string;
  creatorName: string;
  variantLabel?: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: Address;
  deliveryMethod: 'standard' | 'express';
  paymentMethod: 'upi' | 'card' | 'cod' | 'wallet';
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  shippingFee: number;
  illustrativeTax: number;
  total: number;
  status: OrderStatus;
  timeline: OrderTimelineEvent[];
  estimatedDelivery: string;
  createdAt: string;
  isDemoOrder: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  link?: string;
}

export interface StorefrontSettings {
  storeName: string;
  announcementText: string;
  heroHeadline: string;
  heroSubheading: string;
  currencySymbol: string;
  commissionPercent: number;
  standardShippingFee: number;
  freeShippingThreshold: number;
  expressShippingFee: number;
  codEnabled: boolean;
}
