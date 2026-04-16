// ═══════════════ PRODUCT TYPES ═══════════════

export interface ProductImage {
  url: string;
  publicId: string;
}

export interface ProductVariant {
  _id: string;
  size: string;
  color: string;
  stock: number;
  sku?: string;
}

export interface SizeChartEntry {
  size: string;
  chest: string;
  waist: string;
  hip: string;
  length: string;
  shoulder?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  price: number;
  salePrice: number | null;
  images: ProductImage[];
  category: string;
  subcategory: string;
  tags: string[];
  variants: ProductVariant[];
  sizeChart: SizeChartEntry[];
  totalStock: number;
  sold: number;
  rating: number;
  numReviews: number;
  featured: boolean;
  isNew: boolean;
  isTrending: boolean;
  material: string;
  careInstructions: string;
  returnPolicy: string;
  exchangePolicy: string;
  codAvailable: boolean;
  freeShipping: boolean;
  freeShippingAbove: number;
  active: boolean;
  createdAt: string;
}

// ═══════════════ USER TYPES ═══════════════

export interface Address {
  _id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  savedSizes?: { top?: string; bottom?: string; shoe?: string };
  addresses: Address[];
  wishlist: string[];
  isFirstOrder: boolean;
  loyaltyPoints: number;
  referralCode: string;
}

// ═══════════════ CART TYPES ═══════════════

export interface CartItem {
  _id: string;
  product: string | Product;
  name: string;
  image: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
  salePrice: number | null;
}

export interface Cart {
  _id: string;
  user: string;
  items: CartItem[];
  couponCode: string;
  couponDiscount: number;
  subtotal: number;
  itemCount: number;
}

// ═══════════════ ORDER TYPES ═══════════════

export interface OrderItem {
  product: string;
  name: string;
  image: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
}

export interface TimelineEntry {
  status: string;
  message: string;
  date: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  user: string | User;
  items: OrderItem[];
  shippingAddress: Address;
  subtotal: number;
  shippingCharge: number;
  discount: number;
  couponCode: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  trackingNumber: string;
  trackingUrl: string;
  estimatedDelivery: string;
  deliveredAt: string;
  cancelledAt: string;
  cancelReason: string;
  timeline: TimelineEntry[];
  upiQrCode: string;
  upiLink: string;
  adminConfirmedAt: string;
  createdAt: string;
}

// ═══════════════ CAMPAIGN TYPES ═══════════════

export interface Campaign {
  _id: string;
  title: string;
  subtitle: string;
  description: string;
  bannerImage: ProductImage;
  campaignType: string;
  displayType: string;
  ctaText: string;
  ctaUrl: string;
  couponCode: string;
  discountType: string;
  discountValue: number;
  minCartValue: number;
  maxUsage: number;
  usageCount: number;
  targetProducts: string[];
  targetCategories: string[];
  targetAudience: string;
  deviceTarget: string;
  startDate: string;
  endDate: string;
  priority: number;
  activeStatus: boolean;
  popupDelay: number;
  popupFrequency: string;
  festiveTheme: string;
  festiveColors: { primary: string; secondary: string; accent: string };
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
  isLive: boolean;
  createdAt: string;
}

// ═══════════════ COUPON TYPES ═══════════════

export interface Coupon {
  _id: string;
  code: string;
  description: string;
  discountType: string;
  discountValue: number;
  minCartValue: number;
  maxDiscount: number;
  maxUsage: number;
  usedCount: number;
  startDate: string;
  endDate: string;
  active: boolean;
  isFirstOrderOnly: boolean;
}

// ═══════════════ REVIEW TYPES ═══════════════

export interface Review {
  _id: string;
  user: { _id: string; name: string; avatar: string };
  product: string;
  rating: number;
  title: string;
  comment: string;
  images: ProductImage[];
  helpful: number;
  verified: boolean;
  createdAt: string;
}

// ═══════════════ RETURN/EXCHANGE ═══════════════

export interface ReturnRequest {
  _id: string;
  order: string | Order;
  user: string | User;
  orderItemIndex: number;
  reason: string;
  description: string;
  images: ProductImage[];
  status: string;
  refundAmount: number;
  adminNotes: string;
  timeline: TimelineEntry[];
  createdAt: string;
}

export interface ExchangeRequest {
  _id: string;
  order: string | Order;
  user: string | User;
  orderItemIndex: number;
  reason: string;
  description: string;
  newSize: string;
  newColor: string;
  status: string;
  adminNotes: string;
  timeline: TimelineEntry[];
  createdAt: string;
}

// ═══════════════ ANALYTICS ═══════════════

export interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  totalProducts: number;
  pendingOrders: number;
  pendingReturns: number;
  pendingExchanges: number;
  activeCampaigns: number;
}

export interface RevenueChartData {
  _id: string;
  revenue: number;
  count: number;
}
