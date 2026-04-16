import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, CartItem, Campaign } from '@/types';

// ═══════════════ AUTH STORE ═══════════════
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) => {
        localStorage.setItem('luxe_token', token);
        set({ user, token, isAuthenticated: true });
      },
      logout: () => {
        localStorage.removeItem('luxe_token');
        set({ user: null, token: null, isAuthenticated: false });
      },
      updateUser: (data) => set((state) => ({ user: state.user ? { ...state.user, ...data } : null })),
    }),
    { name: 'luxe-auth' }
  )
);

// ═══════════════ CART STORE ═══════════════
interface CartState {
  items: CartItem[];
  couponCode: string;
  couponDiscount: number;
  isOpen: boolean;
  setItems: (items: CartItem[]) => void;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, qty: number) => void;
  setCoupon: (code: string, discount: number) => void;
  clearCoupon: () => void;
  clearCart: () => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  subtotal: () => number;
  itemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: '',
      couponDiscount: 0,
      isOpen: false,
      setItems: (items) => set({ items }),
      addItem: (item) => set((state) => {
        const existing = state.items.findIndex(
          (i) => i.product === item.product && i.size === item.size && i.color === item.color
        );
        if (existing > -1) {
          const newItems = [...state.items];
          newItems[existing].quantity += item.quantity;
          return { items: newItems };
        }
        return { items: [...state.items, item] };
      }),
      removeItem: (id) => set((state) => ({ items: state.items.filter((i) => i._id !== id) })),
      updateQuantity: (id, qty) => set((state) => ({
        items: state.items.map((i) => (i._id === id ? { ...i, quantity: qty } : i)),
      })),
      setCoupon: (code, discount) => set({ couponCode: code, couponDiscount: discount }),
      clearCoupon: () => set({ couponCode: '', couponDiscount: 0 }),
      clearCart: () => set({ items: [], couponCode: '', couponDiscount: 0 }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      subtotal: () => get().items.reduce((sum, item) => sum + (item.salePrice || item.price) * item.quantity, 0),
      itemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    { name: 'luxe-cart', partialize: (state) => ({ items: state.items, couponCode: state.couponCode, couponDiscount: state.couponDiscount }) }
  )
);

// ═══════════════ WISHLIST STORE ═══════════════
interface WishlistState {
  items: string[];
  setItems: (items: string[]) => void;
  toggle: (id: string) => void;
  has: (id: string) => boolean;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      setItems: (items) => set({ items }),
      toggle: (id) => set((state) => ({
        items: state.items.includes(id) ? state.items.filter((i) => i !== id) : [...state.items, id],
      })),
      has: (id) => get().items.includes(id),
    }),
    { name: 'luxe-wishlist' }
  )
);

// ═══════════════ PROMO STORE ═══════════════
interface PromoState {
  campaigns: Campaign[];
  stripCampaign: Campaign | null;
  heroCampaigns: Campaign[];
  popupCampaign: Campaign | null;
  popupShown: boolean;
  setCampaigns: (campaigns: Campaign[]) => void;
  setPopupShown: () => void;
}

export const usePromoStore = create<PromoState>()((set) => ({
  campaigns: [],
  stripCampaign: null,
  heroCampaigns: [],
  popupCampaign: null,
  popupShown: false,
  setCampaigns: (campaigns) => {
    const now = new Date();
    const active = campaigns.filter((c) => c.activeStatus && new Date(c.startDate) <= now && new Date(c.endDate) >= now);
    set({
      campaigns: active,
      stripCampaign: active.find((c) => c.displayType === 'sticky_strip') || null,
      heroCampaigns: active.filter((c) => c.displayType === 'hero_banner').sort((a, b) => b.priority - a.priority),
      popupCampaign: active.find((c) => c.displayType === 'popup_modal') || null,
    });
  },
  setPopupShown: () => set({ popupShown: true }),
}));
