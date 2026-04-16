'use client';

import { motion } from 'framer-motion';
import { DollarSign, ShoppingCart, Users, Package, TrendingUp, ArrowUpRight, ArrowDownRight, Clock, Megaphone, BarChart3 } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatPrice, formatDate, getStatusColor, cn } from '@/lib/utils';

const stats = [
  { label: 'Total Revenue', value: '₹4,52,890', change: '+12.5%', up: true, icon: DollarSign, color: 'bg-emerald-50 text-emerald-600' },
  { label: 'Total Orders', value: '286', change: '+8.2%', up: true, icon: ShoppingCart, color: 'bg-blue-50 text-blue-600' },
  { label: 'Total Customers', value: '1,432', change: '+15.3%', up: true, icon: Users, color: 'bg-purple-50 text-purple-600' },
  { label: 'Active Products', value: '94', change: '-2', up: false, icon: Package, color: 'bg-orange-50 text-orange-600' },
];

const revenueData = [
  { date: 'Apr 10', revenue: 45200, orders: 32 },
  { date: 'Apr 11', revenue: 52100, orders: 38 },
  { date: 'Apr 12', revenue: 48900, orders: 35 },
  { date: 'Apr 13', revenue: 61300, orders: 42 },
  { date: 'Apr 14', revenue: 55800, orders: 40 },
  { date: 'Apr 15', revenue: 72400, orders: 48 },
  { date: 'Apr 16', revenue: 68100, orders: 45 },
];

const topProducts = [
  { name: 'Premium Linen Shirt', sold: 45, revenue: 80955, image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=100' },
  { name: 'Elegant Wrap Dress', sold: 67, revenue: 167433, image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=100' },
  { name: 'Leather Crossbody Bag', sold: 42, revenue: 125958, image: 'https://images.unsplash.com/photo-1548036328-c9fa89b128fa?w=100' },
  { name: 'Oversized Cotton Tee', sold: 120, revenue: 107880, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=100' },
];

const recentOrders = [
  { id: 'LX84729301', customer: 'Arjun Sharma', amount: 1799, status: 'shipped', date: '2026-04-16' },
  { id: 'LX84729302', customer: 'Priya Patel', amount: 4998, status: 'confirmed', date: '2026-04-16' },
  { id: 'LX84729303', customer: 'Rahul Singh', amount: 2499, status: 'placed', date: '2026-04-15' },
  { id: 'LX84729304', customer: 'Neha Gupta', amount: 6798, status: 'delivered', date: '2026-04-14' },
  { id: 'LX84729305', customer: 'Vikram Kumar', amount: 3199, status: 'processing', date: '2026-04-14' },
];

const quickStats = [
  { label: 'Pending Orders', value: 12, icon: Clock, color: 'text-yellow-600' },
  { label: 'Active Campaigns', value: 5, icon: Megaphone, color: 'text-blue-600' },
  { label: 'Pending Returns', value: 3, icon: TrendingUp, color: 'text-red-600' },
];

export default function AdminDashboard() {
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Welcome back! Here&apos;s your store overview.</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">Last updated</p>
          <p className="text-sm font-medium text-gray-600">{new Date().toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white rounded-2xl p-5 border border-gray-100 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', stat.color)}>
                <stat.icon className="w-5 h-5" />
              </div>
              <span className={cn('text-xs font-semibold flex items-center gap-0.5',
                stat.up ? 'text-green-600' : 'text-red-500')}>
                {stat.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {stat.change}
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Revenue Overview (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#c9a96e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#c9a96e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Revenue']}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
              <Area type="monotone" dataKey="revenue" stroke="#c9a96e" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Quick Stats</h3>
          <div className="space-y-4">
            {quickStats.map((qs) => (
              <div key={qs.label} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <qs.icon className={cn('w-5 h-5', qs.color)} />
                  <span className="text-sm text-gray-600">{qs.label}</span>
                </div>
                <span className="text-lg font-bold text-gray-900">{qs.value}</span>
              </div>
            ))}
          </div>
          {/* Orders bar chart */}
          <h3 className="text-sm font-semibold text-gray-900 mt-6 mb-3">Orders by Day</h3>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={revenueData}>
              <Bar dataKey="orders" fill="#c9a96e" radius={[4, 4, 0, 0]} />
              <XAxis dataKey="date" fontSize={9} tickLine={false} axisLine={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Top Selling Products</h3>
          <div className="space-y-3">
            {topProducts.map((product, i) => (
              <div key={product.name} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors">
                <span className="text-xs font-bold text-gray-400 w-5">#{i + 1}</span>
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{product.name}</p>
                  <p className="text-xs text-gray-400">{product.sold} sold</p>
                </div>
                <span className="text-sm font-semibold text-gray-900">{formatPrice(product.revenue)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Recent Orders</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-400 uppercase tracking-wider">
                  <th className="text-left pb-3">Order</th>
                  <th className="text-left pb-3">Customer</th>
                  <th className="text-right pb-3">Amount</th>
                  <th className="text-right pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="py-3 font-medium text-gray-900">{order.id}</td>
                    <td className="py-3 text-gray-600">{order.customer}</td>
                    <td className="py-3 text-right font-medium">{formatPrice(order.amount)}</td>
                    <td className="py-3 text-right">
                      <span className={cn('px-2 py-1 rounded-full text-[10px] font-medium capitalize', getStatusColor(order.status))}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
