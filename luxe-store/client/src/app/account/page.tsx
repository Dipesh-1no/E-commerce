'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { User, Package, RefreshCw, Heart, MapPin, Settings, LogOut, ChevronRight, Clock, Truck, CheckCircle, XCircle } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { formatPrice, formatDate, getStatusColor, cn } from '@/lib/utils';
import Link from 'next/link';

const tabs = [
  { id: 'orders', label: 'My Orders', icon: Package },
  { id: 'returns', label: 'Returns', icon: RefreshCw },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
  { id: 'profile', label: 'Profile', icon: Settings },
];

const demoOrders = [
  { _id: '1', orderNumber: 'LX84729301', items: [{ name: 'Premium Linen Shirt', image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=200', size: 'M', quantity: 1, price: 1799 }], totalAmount: 1799, orderStatus: 'shipped', paymentMethod: 'razorpay', paymentStatus: 'paid', trackingNumber: 'DELHIVERY123456', createdAt: '2026-04-12T10:30:00Z', timeline: [{ status: 'placed', message: 'Order placed', date: '2026-04-12T10:30:00Z' }, { status: 'confirmed', message: 'Payment confirmed', date: '2026-04-12T10:31:00Z' }, { status: 'shipped', message: 'Order shipped via Delhivery', date: '2026-04-13T14:00:00Z' }] },
  { _id: '2', orderNumber: 'LX84729302', items: [{ name: 'Elegant Wrap Dress', image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=200', size: 'S', quantity: 1, price: 2499 }], totalAmount: 2499, orderStatus: 'delivered', paymentMethod: 'cod', paymentStatus: 'paid', trackingNumber: '', createdAt: '2026-04-05T08:00:00Z', timeline: [{ status: 'placed', message: 'Order placed', date: '2026-04-05' }, { status: 'delivered', message: 'Delivered', date: '2026-04-09' }] },
];

const statusIcons: Record<string, React.ElementType> = {
  placed: Clock, confirmed: CheckCircle, processing: Package, shipped: Truck, delivered: CheckCircle, cancelled: XCircle,
};

export default function AccountPage() {
  const [activeTab, setActiveTab] = useState('orders');
  const { user, isAuthenticated, logout } = useAuthStore();
  const router = useRouter();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <div className="text-center">
          <User className="w-16 h-16 text-luxe-300 mx-auto mb-4" />
          <h2 className="font-display text-2xl font-bold mb-2">Login to your account</h2>
          <p className="text-sm text-luxe-500 mb-6">Access your orders, wishlist, and more</p>
          <Link href="/auth/login" className="btn-luxe rounded-xl inline-block">Login Now</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <div className="bg-white border-b border-luxe-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gold/10 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-gold" />
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-charcoal">Hi, {user?.name || 'User'}!</h1>
              <p className="text-xs text-luxe-500">{user?.email}</p>
            </div>
            <button onClick={() => { logout(); router.push('/'); }}
              className="ml-auto flex items-center gap-2 text-sm text-red-500 hover:text-red-700 transition-colors">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar */}
          <div className="md:w-56 flex-shrink-0">
            <div className="bg-white rounded-2xl p-2 luxe-shadow">
              {tabs.map((tab) => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={cn('w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left',
                    activeTab === tab.id ? 'bg-charcoal text-white' : 'text-luxe-600 hover:bg-luxe-50')}>
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1">
            {/* Orders */}
            {activeTab === 'orders' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                <h2 className="font-display text-xl font-semibold mb-4">My Orders</h2>
                {demoOrders.map((order) => (
                  <div key={order._id} className="bg-white rounded-2xl p-5 sm:p-6 luxe-shadow">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <div>
                        <p className="text-sm font-semibold text-charcoal">#{order.orderNumber}</p>
                        <p className="text-xs text-luxe-400">Placed on {formatDate(order.createdAt)}</p>
                      </div>
                      <span className={cn('px-3 py-1 rounded-full text-xs font-medium capitalize', getStatusColor(order.orderStatus))}>
                        {order.orderStatus.replace('_', ' ')}
                      </span>
                    </div>
                    {order.items.map((item, i) => (
                      <div key={i} className="flex gap-4 py-3 border-t border-luxe-100">
                        <div className="w-16 h-20 rounded-lg overflow-hidden bg-luxe-100 flex-shrink-0">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{item.name}</p>
                          <p className="text-xs text-luxe-400">Size: {item.size} • Qty: {item.quantity}</p>
                          <p className="text-sm font-semibold mt-1">{formatPrice(item.price)}</p>
                        </div>
                      </div>
                    ))}
                    {/* Order Timeline */}
                    <div className="mt-4 pt-4 border-t border-luxe-100">
                      <div className="flex items-center gap-3 overflow-x-auto pb-2">
                        {order.timeline.map((entry, i) => {
                          const Icon = statusIcons[entry.status] || Clock;
                          return (
                            <div key={i} className="flex items-center gap-2 flex-shrink-0">
                              <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center">
                                <Icon className="w-3.5 h-3.5 text-green-600" />
                              </div>
                              <span className="text-[10px] text-luxe-500 capitalize">{entry.status.replace('_', ' ')}</span>
                              {i < order.timeline.length - 1 && <div className="w-8 h-0.5 bg-green-200" />}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button className="text-xs text-gold font-medium hover:underline">Track Order</button>
                      {order.orderStatus === 'delivered' && (
                        <>
                          <span className="text-luxe-200">|</span>
                          <button className="text-xs text-luxe-500 font-medium hover:text-charcoal">Request Return</button>
                          <span className="text-luxe-200">|</span>
                          <button className="text-xs text-luxe-500 font-medium hover:text-charcoal">Exchange</button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {/* Returns */}
            {activeTab === 'returns' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="font-display text-xl font-semibold mb-4">Return Requests</h2>
                <div className="bg-white rounded-2xl p-8 luxe-shadow text-center">
                  <RefreshCw className="w-12 h-12 text-luxe-300 mx-auto mb-3" />
                  <p className="text-sm text-luxe-500">No return requests yet</p>
                  <p className="text-xs text-luxe-400 mt-1">You can request a return within 7 days of delivery</p>
                </div>
              </motion.div>
            )}

            {/* Wishlist */}
            {activeTab === 'wishlist' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="font-display text-xl font-semibold mb-4">My Wishlist</h2>
                <div className="bg-white rounded-2xl p-8 luxe-shadow text-center">
                  <Heart className="w-12 h-12 text-luxe-300 mx-auto mb-3" />
                  <p className="text-sm text-luxe-500">Your wishlist is empty</p>
                  <Link href="/products" className="text-xs text-gold font-medium hover:underline mt-2 inline-block">Browse Products</Link>
                </div>
              </motion.div>
            )}

            {/* Addresses */}
            {activeTab === 'addresses' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-xl font-semibold">Saved Addresses</h2>
                  <button className="text-sm text-gold font-medium hover:underline">+ Add New</button>
                </div>
                <div className="bg-white rounded-2xl p-8 luxe-shadow text-center">
                  <MapPin className="w-12 h-12 text-luxe-300 mx-auto mb-3" />
                  <p className="text-sm text-luxe-500">No saved addresses</p>
                  <p className="text-xs text-luxe-400 mt-1">Add an address for faster checkout</p>
                </div>
              </motion.div>
            )}

            {/* Profile */}
            {activeTab === 'profile' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="font-display text-xl font-semibold mb-4">Profile Settings</h2>
                <div className="bg-white rounded-2xl p-6 sm:p-8 luxe-shadow">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-luxe-500 mb-1.5">Full Name</label>
                      <input type="text" defaultValue={user?.name} className="w-full px-4 py-3 border border-luxe-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-luxe-500 mb-1.5">Phone Number</label>
                      <input type="tel" defaultValue={user?.phone} className="w-full px-4 py-3 border border-luxe-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-luxe-500 mb-1.5">Email Address</label>
                      <input type="email" defaultValue={user?.email} disabled className="w-full px-4 py-3 border border-luxe-200 rounded-xl text-sm bg-luxe-50 text-luxe-400" />
                    </div>
                  </div>
                  <h3 className="text-sm font-semibold mt-6 mb-3">Saved Sizes</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {['Top', 'Bottom', 'Shoe'].map(type => (
                      <div key={type}>
                        <label className="block text-xs text-luxe-500 mb-1">{type}</label>
                        <select className="w-full px-3 py-2.5 border border-luxe-200 rounded-lg text-sm focus:outline-none focus:border-gold">
                          <option>Select</option>
                          {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(s => <option key={s}>{s}</option>)}
                        </select>
                      </div>
                    ))}
                  </div>
                  <button className="mt-6 btn-luxe rounded-xl w-full sm:w-auto">Save Changes</button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
