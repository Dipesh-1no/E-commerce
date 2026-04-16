'use client';

import { useState } from 'react';
import { Search, CheckCircle, XCircle, Eye, Clock, Package, RefreshCw } from 'lucide-react';
import { formatDate, getStatusColor, cn } from '@/lib/utils';

const demoReturns = [
  { _id: '1', orderNumber: 'LX84729301', customer: 'Arjun Sharma', product: 'Premium Linen Shirt', reason: 'wrong_size', status: 'requested', refundAmount: 1799, createdAt: '2026-04-15' },
  { _id: '2', orderNumber: 'LX84729304', customer: 'Neha Gupta', product: 'Elegant Wrap Dress', reason: 'not_as_described', status: 'approved', refundAmount: 2499, createdAt: '2026-04-14' },
  { _id: '3', orderNumber: 'LX84729302', customer: 'Priya Patel', product: 'Cashmere Crew Neck', reason: 'defective', status: 'refunded', refundAmount: 3199, createdAt: '2026-04-12' },
];

const demoExchanges = [
  { _id: '1', orderNumber: 'LX84729305', customer: 'Vikram Kumar', product: 'Classic Silk Blazer', reason: 'wrong_size', newSize: 'XL', status: 'requested', createdAt: '2026-04-15' },
  { _id: '2', orderNumber: 'LX84729301', customer: 'Arjun Sharma', product: 'Oversized Cotton Tee', reason: 'wrong_color', newSize: 'L', status: 'new_item_shipped', createdAt: '2026-04-13' },
];

export default function AdminReturnsPage() {
  const [tab, setTab] = useState<'returns' | 'exchanges'>('returns');
  const [returns, setReturns] = useState(demoReturns);
  const [exchanges, setExchanges] = useState(demoExchanges);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Returns & Exchanges</h1>
        <p className="text-sm text-gray-500 mt-1">Manage customer return and exchange requests</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-3 mb-6">
        <button onClick={() => setTab('returns')}
          className={cn('flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all',
            tab === 'returns' ? 'bg-charcoal text-white' : 'bg-white text-gray-500 border border-gray-200')}>
          <RefreshCw className="w-4 h-4" /> Returns ({returns.length})
        </button>
        <button onClick={() => setTab('exchanges')}
          className={cn('flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all',
            tab === 'exchanges' ? 'bg-charcoal text-white' : 'bg-white text-gray-500 border border-gray-200')}>
          <Package className="w-4 h-4" /> Exchanges ({exchanges.length})
        </button>
      </div>

      {/* Returns Table */}
      {tab === 'returns' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr className="text-xs text-gray-500 uppercase tracking-wider">
                  <th className="text-left px-4 py-3">Order</th>
                  <th className="text-left px-4 py-3">Customer</th>
                  <th className="text-left px-4 py-3">Product</th>
                  <th className="text-left px-4 py-3">Reason</th>
                  <th className="text-right px-4 py-3">Refund</th>
                  <th className="text-center px-4 py-3">Status</th>
                  <th className="text-right px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {returns.map((r) => (
                  <tr key={r._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{r.orderNumber}</td>
                    <td className="px-4 py-3 text-gray-600">{r.customer}</td>
                    <td className="px-4 py-3 text-gray-600">{r.product}</td>
                    <td className="px-4 py-3 capitalize text-gray-500 text-xs">{r.reason.replace('_', ' ')}</td>
                    <td className="px-4 py-3 text-right font-medium">₹{r.refundAmount}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={cn('px-2 py-1 rounded-full text-[10px] font-medium capitalize', getStatusColor(r.status))}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {r.status === 'requested' && (
                        <div className="flex items-center justify-end gap-1.5">
                          <button onClick={() => setReturns(prev => prev.map(x => x._id === r._id ? { ...x, status: 'approved' } : x))}
                            className="p-1.5 hover:bg-green-50 rounded-lg text-green-500"><CheckCircle className="w-4 h-4" /></button>
                          <button onClick={() => setReturns(prev => prev.map(x => x._id === r._id ? { ...x, status: 'rejected' } : x))}
                            className="p-1.5 hover:bg-red-50 rounded-lg text-red-400"><XCircle className="w-4 h-4" /></button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Exchanges Table */}
      {tab === 'exchanges' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr className="text-xs text-gray-500 uppercase tracking-wider">
                  <th className="text-left px-4 py-3">Order</th>
                  <th className="text-left px-4 py-3">Customer</th>
                  <th className="text-left px-4 py-3">Product</th>
                  <th className="text-left px-4 py-3">Reason</th>
                  <th className="text-center px-4 py-3">New Size</th>
                  <th className="text-center px-4 py-3">Status</th>
                  <th className="text-right px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {exchanges.map((e) => (
                  <tr key={e._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{e.orderNumber}</td>
                    <td className="px-4 py-3 text-gray-600">{e.customer}</td>
                    <td className="px-4 py-3 text-gray-600">{e.product}</td>
                    <td className="px-4 py-3 capitalize text-gray-500 text-xs">{e.reason.replace('_', ' ')}</td>
                    <td className="px-4 py-3 text-center font-medium text-gold">{e.newSize}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={cn('px-2 py-1 rounded-full text-[10px] font-medium capitalize', getStatusColor(e.status))}>
                        {e.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {e.status === 'requested' && (
                        <div className="flex items-center justify-end gap-1.5">
                          <button onClick={() => setExchanges(prev => prev.map(x => x._id === e._id ? { ...x, status: 'approved' } : x))}
                            className="p-1.5 hover:bg-green-50 rounded-lg text-green-500"><CheckCircle className="w-4 h-4" /></button>
                          <button onClick={() => setExchanges(prev => prev.map(x => x._id === e._id ? { ...x, status: 'rejected' } : x))}
                            className="p-1.5 hover:bg-red-50 rounded-lg text-red-400"><XCircle className="w-4 h-4" /></button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
