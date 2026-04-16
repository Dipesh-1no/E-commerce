'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, CheckCircle, X, Loader2, ShoppingCart, ExternalLink, MessageSquare, Eye } from 'lucide-react';
import { orderAPI } from '@/lib/api';
import { formatPrice, formatDate, getStatusColor, cn } from '@/lib/utils';
import toast from 'react-hot-toast';

const statusFilters = ['all', 'placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

interface OrderUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
}

interface OrderItem {
  _id?: string;
  product: string;
  name: string;
  image: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
}

interface OrderData {
  _id: string;
  orderNumber: string;
  user: OrderUser;
  items: OrderItem[];
  totalAmount: number;
  subtotal: number;
  shippingCharge: number;
  discount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  trackingNumber: string;
  upiQrCode: string;
  upiLink: string;
  adminConfirmedAt: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    line1: string;
    line2: string;
    city: string;
    state: string;
    pincode: string;
  };
  timeline: { status: string; message: string; date: string }[];
  createdAt: string;
}

export default function AdminOrdersPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderData | null>(null);

  // ─── Load Orders ───
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params: any = { limit: 50 };
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await orderAPI.getAll(params);
      setOrders(res.data.orders);
    } catch (err: any) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const filtered = orders.filter(o => {
    const matchSearch = o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      (o.user?.name || '').toLowerCase().includes(search.toLowerCase());
    return matchSearch;
  });

  // ─── Update Status ───
  const updateStatus = async (id: string, newStatus: string) => {
    try {
      await orderAPI.updateStatus(id, { orderStatus: newStatus });
      toast.success(`Order status updated to ${newStatus}`);
      fetchOrders();
    } catch (err: any) {
      toast.error('Status update failed');
    }
  };

  // ─── Confirm Payment ───
  const confirmPayment = async (id: string) => {
    setConfirmingId(id);
    try {
      const res = await orderAPI.confirmPayment(id);
      toast.success('✅ Payment confirmed! WhatsApp notification sent.');

      // If wa.me link is returned (API not configured), open it
      if (res.data.waLink) {
        window.open(res.data.waLink, '_blank');
      }

      fetchOrders();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Confirmation failed');
    } finally {
      setConfirmingId(null);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-sm text-gray-500 mt-1">{orders.length} total orders</p>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2">
        {statusFilters.map(status => (
          <button key={status} onClick={() => setStatusFilter(status)}
            className={cn('px-3 py-1.5 rounded-full text-xs font-medium capitalize whitespace-nowrap transition-all',
              statusFilter === status ? 'bg-charcoal text-white' : 'bg-white text-gray-500 border border-gray-200 hover:border-gray-400')}>
            {status}
          </button>
        ))}
      </div>

      <div className="mb-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search orders..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-6 h-6 animate-spin text-gold" />
            <span className="ml-3 text-sm text-gray-500">Loading orders...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <ShoppingCart className="w-12 h-12 mb-3" />
            <p className="text-sm">No orders found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr className="text-xs text-gray-500 uppercase tracking-wider">
                  <th className="text-left px-4 py-3">Order</th>
                  <th className="text-left px-4 py-3">Customer</th>
                  <th className="text-right px-4 py-3">Amount</th>
                  <th className="text-center px-4 py-3">Payment</th>
                  <th className="text-center px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Date</th>
                  <th className="text-right px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{order.orderNumber}</p>
                      <p className="text-[10px] text-gray-400">{order.items?.length || 0} items</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{order.user?.name || 'N/A'}</p>
                      <p className="text-xs text-gray-400">{order.user?.email || ''}</p>
                      {order.user?.phone && <p className="text-[10px] text-gray-400">📱 {order.user.phone}</p>}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">{formatPrice(order.totalAmount)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={cn('px-2 py-1 rounded-full text-[10px] font-medium capitalize', getStatusColor(order.paymentStatus))}>
                        {order.paymentStatus}
                      </span>
                      <p className="text-[10px] text-gray-400 mt-0.5 uppercase">{order.paymentMethod?.replace('_', ' ')}</p>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={cn('px-2.5 py-1 rounded-full text-[10px] font-medium capitalize', getStatusColor(order.orderStatus))}>
                        {order.orderStatus?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{formatDate(order.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {/* View Details */}
                        <button onClick={() => setSelectedOrder(order)}
                          className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors text-blue-500" title="View Details">
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        {/* Confirm Payment Button — UPI/COD pending orders */}
                        {order.paymentStatus === 'pending' && (
                          <button onClick={() => confirmPayment(order._id)}
                            disabled={confirmingId === order._id}
                            className="flex items-center gap-1 px-2.5 py-1.5 bg-green-50 text-green-700 rounded-lg text-[11px] font-medium hover:bg-green-100 transition-colors disabled:opacity-50">
                            {confirmingId === order._id ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <CheckCircle className="w-3 h-3" />
                            )}
                            Confirm Payment
                          </button>
                        )}

                        {/* Status Update Dropdown */}
                        <select onChange={(e) => updateStatus(order._id, e.target.value)} value={order.orderStatus}
                          className="text-xs px-2 py-1.5 border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-gold">
                          {['placed', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'].map(s => (
                            <option key={s} value={s}>{s.replace('_', ' ')}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ═══════════════ ORDER DETAIL MODAL ═══════════════ */}
      <AnimatePresence>
        {selectedOrder && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50" onClick={() => setSelectedOrder(null)} />
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
              className="fixed inset-4 sm:inset-auto sm:top-[5%] sm:left-1/2 sm:-translate-x-1/2 sm:w-[650px] sm:max-h-[90vh] bg-white rounded-2xl shadow-2xl z-50 overflow-y-auto">

              <div className="sticky top-0 bg-white z-10 px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">📦 Order #{selectedOrder.orderNumber}</h2>
                <button onClick={() => setSelectedOrder(null)} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
              </div>

              <div className="p-6 space-y-5">
                {/* Status badges */}
                <div className="flex gap-3 flex-wrap">
                  <span className={cn('px-3 py-1.5 rounded-full text-xs font-medium capitalize', getStatusColor(selectedOrder.orderStatus))}>
                    Order: {selectedOrder.orderStatus?.replace('_', ' ')}
                  </span>
                  <span className={cn('px-3 py-1.5 rounded-full text-xs font-medium capitalize', getStatusColor(selectedOrder.paymentStatus))}>
                    Payment: {selectedOrder.paymentStatus}
                  </span>
                  <span className="px-3 py-1.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 uppercase">
                    {selectedOrder.paymentMethod?.replace('_', ' ')}
                  </span>
                </div>

                {/* Customer Info */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <h3 className="text-xs font-medium text-gray-500 mb-2 uppercase">Customer</h3>
                  <p className="text-sm font-medium">{selectedOrder.user?.name}</p>
                  <p className="text-xs text-gray-500">{selectedOrder.user?.email}</p>
                  {selectedOrder.user?.phone && (
                    <p className="text-xs text-gray-500 mt-1">📱 {selectedOrder.user.phone}</p>
                  )}
                </div>

                {/* Shipping Address */}
                {selectedOrder.shippingAddress && (
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h3 className="text-xs font-medium text-gray-500 mb-2 uppercase">Shipping Address</h3>
                    <p className="text-sm">{selectedOrder.shippingAddress.fullName}</p>
                    <p className="text-xs text-gray-500">{selectedOrder.shippingAddress.line1}</p>
                    {selectedOrder.shippingAddress.line2 && <p className="text-xs text-gray-500">{selectedOrder.shippingAddress.line2}</p>}
                    <p className="text-xs text-gray-500">
                      {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} — {selectedOrder.shippingAddress.pincode}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">📱 {selectedOrder.shippingAddress.phone}</p>
                  </div>
                )}

                {/* Order Items */}
                <div>
                  <h3 className="text-xs font-medium text-gray-500 mb-2 uppercase">Items</h3>
                  <div className="space-y-2">
                    {selectedOrder.items?.map((item, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-200">
                          {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{item.name}</p>
                          <p className="text-[11px] text-gray-400">Size: {item.size} {item.color ? `• Color: ${item.color}` : ''} • Qty: {item.quantity}</p>
                        </div>
                        <p className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
                  <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{formatPrice(selectedOrder.subtotal)}</span></div>
                  <div className="flex justify-between text-gray-500"><span>Shipping</span><span>{selectedOrder.shippingCharge === 0 ? 'FREE' : formatPrice(selectedOrder.shippingCharge)}</span></div>
                  {selectedOrder.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(selectedOrder.discount)}</span></div>}
                  <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-200"><span>Total</span><span>{formatPrice(selectedOrder.totalAmount)}</span></div>
                </div>

                {/* UPI QR Code */}
                {selectedOrder.upiQrCode && selectedOrder.paymentStatus === 'pending' && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-center">
                    <h3 className="text-xs font-medium text-yellow-700 mb-2 uppercase">UPI Payment QR Code</h3>
                    <img src={selectedOrder.upiQrCode} alt="UPI QR Code" className="w-48 h-48 mx-auto rounded-lg" />
                    <p className="text-xs text-yellow-600 mt-2">Customer ko ye QR code scan karna hai</p>
                  </div>
                )}

                {/* Admin Confirmed Info */}
                {selectedOrder.adminConfirmedAt && (
                  <div className="bg-green-50 border border-green-200 rounded-xl p-3 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <p className="text-xs text-green-700">Payment confirmed on {formatDate(selectedOrder.adminConfirmedAt)}</p>
                  </div>
                )}

                {/* Timeline */}
                {selectedOrder.timeline?.length > 0 && (
                  <div>
                    <h3 className="text-xs font-medium text-gray-500 mb-2 uppercase">Timeline</h3>
                    <div className="space-y-2">
                      {selectedOrder.timeline.map((t, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <div className="w-2 h-2 rounded-full bg-gold mt-1.5 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium capitalize">{t.status?.replace('_', ' ')}</p>
                            <p className="text-xs text-gray-400">{t.message}</p>
                            {t.date && <p className="text-[10px] text-gray-300">{formatDate(t.date)}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Confirm Payment Button */}
                {selectedOrder.paymentStatus === 'pending' && (
                  <button onClick={() => { confirmPayment(selectedOrder._id); setSelectedOrder(null); }}
                    className="w-full py-3 bg-green-600 text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-green-700 transition-colors">
                    <CheckCircle className="w-4 h-4" /> Confirm Payment & Send WhatsApp
                  </button>
                )}

                {/* WhatsApp manual link */}
                {selectedOrder.user?.phone && (
                  <a href={`https://wa.me/${selectedOrder.user.phone.replace(/[^0-9]/g, '')}`}
                    target="_blank" rel="noopener noreferrer"
                    className="w-full py-2.5 border border-green-200 text-green-700 rounded-xl text-sm font-medium flex items-center justify-center gap-2 hover:bg-green-50 transition-colors">
                    <MessageSquare className="w-4 h-4" /> Open WhatsApp Chat
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
