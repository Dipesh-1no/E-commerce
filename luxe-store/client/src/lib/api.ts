import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('luxe_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('luxe_token');
      // Don't redirect on login page
      if (!window.location.pathname.includes('/auth')) {
        window.location.href = '/auth/login';
      }
    }
    return Promise.reject(error);
  }
);

// ═══════════════ AUTH ═══════════════
export const authAPI = {
  register: (data: { name: string; email: string; password: string; phone?: string }) => api.post('/auth/register', data),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
  addAddress: (data: any) => api.post('/auth/addresses', data),
  updateAddress: (id: string, data: any) => api.put(`/auth/addresses/${id}`, data),
  deleteAddress: (id: string) => api.delete(`/auth/addresses/${id}`),
  toggleWishlist: (productId: string) => api.post(`/auth/wishlist/${productId}`),
};

// ═══════════════ PRODUCTS ═══════════════
export const productAPI = {
  getAll: (params?: any) => api.get('/products', { params }),
  getFeatured: () => api.get('/products/featured'),
  getBySlug: (slug: string) => api.get(`/products/${slug}`),
  create: (data: FormData) => api.post('/products', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id: string, data: FormData) => api.put(`/products/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id: string) => api.delete(`/products/${id}`),
  addReview: (id: string, data: any) => api.post(`/products/${id}/reviews`, data),
};

// ═══════════════ CART ═══════════════
export const cartAPI = {
  get: () => api.get('/cart'),
  add: (data: { productId: string; size: string; color?: string; quantity?: number }) => api.post('/cart/add', data),
  updateQty: (data: { itemId: string; quantity: number }) => api.put('/cart/update', data),
  remove: (itemId: string) => api.delete(`/cart/remove/${itemId}`),
  applyCoupon: (code: string) => api.post('/cart/apply-coupon', { code }),
  removeCoupon: () => api.delete('/cart/remove-coupon'),
  clear: () => api.delete('/cart/clear'),
};

// ═══════════════ ORDERS ═══════════════
export const orderAPI = {
  createRazorpayOrder: (data: any) => api.post('/orders/create-razorpay-order', data),
  verifyPayment: (data: any) => api.post('/orders/verify-payment', data),
  createCOD: (data: any) => api.post('/orders/cod-order', data),
  getMyOrders: () => api.get('/orders/my-orders'),
  getById: (id: string) => api.get(`/orders/${id}`),
  cancel: (id: string, reason: string) => api.put(`/orders/${id}/cancel`, { reason }),
  createUPIOrder: (data: any) => api.post('/orders/upi-order', data),
  // Admin
  getAll: (params?: any) => api.get('/orders/admin/all', { params }),
  updateStatus: (id: string, data: any) => api.put(`/orders/admin/${id}/status`, data),
  confirmPayment: (id: string) => api.put(`/orders/admin/${id}/confirm-payment`),
};

// ═══════════════ ADMIN ═══════════════
export const adminAPI = {
  getDashboard: () => api.get('/admin/analytics/dashboard'),
  // Campaigns
  getCampaigns: () => api.get('/admin/campaigns'),
  getActiveCampaigns: (params?: any) => api.get('/admin/campaigns/active', { params }),
  createCampaign: (data: FormData) => api.post('/admin/campaigns', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateCampaign: (id: string, data: FormData) => api.put(`/admin/campaigns/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteCampaign: (id: string) => api.delete(`/admin/campaigns/${id}`),
  toggleCampaign: (id: string) => api.put(`/admin/campaigns/${id}/toggle`),
  getCampaignAnalytics: (id: string) => api.get(`/admin/campaigns/${id}/analytics`),
  trackImpression: (id: string) => api.post(`/admin/campaigns/${id}/impression`),
  trackClick: (id: string) => api.post(`/admin/campaigns/${id}/click`),
  // Coupons
  getCoupons: () => api.get('/admin/coupons'),
  createCoupon: (data: any) => api.post('/admin/coupons', data),
  updateCoupon: (id: string, data: any) => api.put(`/admin/coupons/${id}`, data),
  deleteCoupon: (id: string) => api.delete(`/admin/coupons/${id}`),
  validateCoupon: (code: string, cartValue: number) => api.post('/admin/coupons/validate', { code, cartValue }),
  // Returns
  getReturns: () => api.get('/admin/returns'),
  getMyReturns: () => api.get('/admin/returns/my'),
  createReturn: (data: any) => api.post('/admin/returns', data),
  updateReturn: (id: string, data: any) => api.put(`/admin/returns/${id}`, data),
  // Exchanges
  getExchanges: () => api.get('/admin/exchanges'),
  getMyExchanges: () => api.get('/admin/exchanges/my'),
  createExchange: (data: any) => api.post('/admin/exchanges', data),
  updateExchange: (id: string, data: any) => api.put(`/admin/exchanges/${id}`, data),
  // WhatsApp
  sendWhatsApp: (data: { phone: string; message: string }) => api.post('/admin/whatsapp/send', data),
  sendWhatsAppCampaign: (data: { phones: string[]; message: string; campaignId?: string }) => api.post('/admin/whatsapp/campaign', data),
  getWhatsAppLogs: (params?: any) => api.get('/admin/whatsapp/logs', { params }),
};

export default api;
