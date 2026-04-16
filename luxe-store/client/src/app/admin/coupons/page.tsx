'use client';

import { useState } from 'react';
import { Plus, Search, Edit2, Trash2, ToggleLeft, ToggleRight, Tag, Copy } from 'lucide-react';
import { formatPrice, formatDate, cn } from '@/lib/utils';
import toast from 'react-hot-toast';

const demoCoupons = [
  { _id: '1', code: 'SUMMER50', description: '50% off Summer Collection', discountType: 'percentage', discountValue: 50, minCartValue: 1999, maxDiscount: 1000, maxUsage: 500, usedCount: 234, startDate: '2026-04-01', endDate: '2026-06-30', active: true, isFirstOrderOnly: false },
  { _id: '2', code: 'WELCOME15', description: 'First order 15% off', discountType: 'percentage', discountValue: 15, minCartValue: 999, maxDiscount: 500, maxUsage: 0, usedCount: 890, startDate: '2026-01-01', endDate: '2026-12-31', active: true, isFirstOrderOnly: true },
  { _id: '3', code: 'FLAT500', description: 'Flat ₹500 off', discountType: 'flat', discountValue: 500, minCartValue: 2999, maxDiscount: 0, maxUsage: 200, usedCount: 67, startDate: '2026-04-10', endDate: '2026-04-30', active: true, isFirstOrderOnly: false },
  { _id: '4', code: 'FREESHIP', description: 'Free shipping on all orders', discountType: 'freeShipping', discountValue: 0, minCartValue: 0, maxDiscount: 0, maxUsage: 0, usedCount: 1234, startDate: '2026-01-01', endDate: '2026-12-31', active: false, isFirstOrderOnly: false },
];

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState(demoCoupons);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ code: '', description: '', discountType: 'percentage', discountValue: 0, minCartValue: 0, maxDiscount: 0, maxUsage: 0, startDate: '', endDate: '', isFirstOrderOnly: false });

  const toggleActive = (id: string) => setCoupons(prev => prev.map(c => c._id === id ? { ...c, active: !c.active } : c));
  const copyCode = (code: string) => { navigator.clipboard.writeText(code); toast.success('Copied!'); };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Coupons</h1>
          <p className="text-sm text-gray-500 mt-1">Manage discount coupons</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-5 py-2.5 bg-charcoal text-white rounded-xl text-sm font-medium hover:bg-gold hover:text-charcoal transition-all">
          <Plus className="w-4 h-4" /> New Coupon
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl p-6 border border-gray-100 mb-6">
          <h3 className="text-lg font-semibold mb-4">Create Coupon</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Code</label>
            <input type="text" value={form.code} onChange={(e) => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" placeholder="SUMMER50" /></div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
            <input type="text" value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" /></div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Discount Type</label>
            <select value={form.discountType} onChange={(e) => setForm(f => ({ ...f, discountType: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold">
              <option value="percentage">Percentage</option><option value="flat">Flat</option><option value="freeShipping">Free Shipping</option>
            </select></div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Value</label>
            <input type="number" value={form.discountValue} onChange={(e) => setForm(f => ({ ...f, discountValue: Number(e.target.value) }))}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" /></div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Min Cart Value</label>
            <input type="number" value={form.minCartValue} onChange={(e) => setForm(f => ({ ...f, minCartValue: Number(e.target.value) }))}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" /></div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Max Discount</label>
            <input type="number" value={form.maxDiscount} onChange={(e) => setForm(f => ({ ...f, maxDiscount: Number(e.target.value) }))}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" /></div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Start Date</label>
            <input type="date" value={form.startDate} onChange={(e) => setForm(f => ({ ...f, startDate: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" /></div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">End Date</label>
            <input type="date" value={form.endDate} onChange={(e) => setForm(f => ({ ...f, endDate: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" /></div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={form.isFirstOrderOnly} onChange={(e) => setForm(f => ({ ...f, isFirstOrderOnly: e.target.checked }))} className="accent-gold" />
                First order only
              </label>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button className="px-6 py-2.5 bg-charcoal text-white rounded-xl text-sm font-medium hover:bg-gold hover:text-charcoal transition-all">Create</button>
            <button onClick={() => setShowForm(false)} className="px-6 py-2.5 border border-gray-200 rounded-xl text-sm">Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="text-xs text-gray-500 uppercase tracking-wider">
                <th className="text-left px-4 py-3">Code</th>
                <th className="text-left px-4 py-3">Type</th>
                <th className="text-right px-4 py-3">Value</th>
                <th className="text-right px-4 py-3">Min Cart</th>
                <th className="text-right px-4 py-3">Used</th>
                <th className="text-center px-4 py-3">Dates</th>
                <th className="text-center px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {coupons.map((c) => (
                <tr key={c._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-gold">{c.code}</span>
                      <button onClick={() => copyCode(c.code)} className="text-gray-300 hover:text-gold"><Copy className="w-3 h-3" /></button>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{c.description}</p>
                  </td>
                  <td className="px-4 py-3 capitalize text-gray-600">{c.discountType}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    {c.discountType === 'percentage' ? `${c.discountValue}%` : c.discountType === 'flat' ? formatPrice(c.discountValue) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">{c.minCartValue > 0 ? formatPrice(c.minCartValue) : '—'}</td>
                  <td className="px-4 py-3 text-right">{c.usedCount}{c.maxUsage > 0 ? `/${c.maxUsage}` : ''}</td>
                  <td className="px-4 py-3 text-center text-xs text-gray-500">{formatDate(c.startDate)} — {formatDate(c.endDate)}</td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => toggleActive(c._id)}>
                      {c.active ? <ToggleRight className="w-6 h-6 text-green-500" /> : <ToggleLeft className="w-6 h-6 text-gray-300" />}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400"><Edit2 className="w-3.5 h-3.5" /></button>
                      <button className="p-1.5 hover:bg-red-50 rounded-lg text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
