'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, Eye, ToggleLeft, ToggleRight, Calendar, Target, Zap, Image, BarChart3, Tag } from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';

const campaignTypes = [
  'hero_banner', 'announcement_strip', 'popup_discount', 'flash_sale', 'category_sale',
  'first_order', 'bogo', 'combo_offer', 'cart_upsell', 'festival',
  'coupon_banner', 'referral_reward', 'whatsapp_promo', 'free_shipping',
  'countdown_sale', 'stock_urgency', 'abandoned_cart', 'exit_intent',
];

const demoCampaigns = [
  { _id: '1', title: 'Summer Sale 2026', subtitle: 'Up to 50% off', campaignType: 'hero_banner', displayType: 'hero_banner', couponCode: 'SUMMER50', discountType: 'percentage', discountValue: 50, startDate: '2026-04-01', endDate: '2026-06-30', activeStatus: true, deviceTarget: 'both', targetAudience: 'all', priority: 10, impressions: 12450, clicks: 2340, conversions: 456, revenue: 234500 },
  { _id: '2', title: 'Flash Deal — Linen Collection', subtitle: 'Limited time only!', campaignType: 'flash_sale', displayType: 'hero_banner', couponCode: '', discountType: 'percentage', discountValue: 30, startDate: '2026-04-15', endDate: '2026-04-20', activeStatus: true, deviceTarget: 'both', targetAudience: 'all', priority: 15, impressions: 5600, clicks: 890, conversions: 123, revenue: 48700 },
  { _id: '3', title: 'First Order Discount', subtitle: 'Welcome to LUXE!', campaignType: 'first_order', displayType: 'popup_modal', couponCode: 'WELCOME15', discountType: 'percentage', discountValue: 15, startDate: '2026-01-01', endDate: '2026-12-31', activeStatus: true, deviceTarget: 'both', targetAudience: 'new_users', priority: 20, impressions: 8900, clicks: 1670, conversions: 890, revenue: 178000 },
  { _id: '4', title: 'Free Shipping Alert', subtitle: 'On orders above ₹999', campaignType: 'free_shipping', displayType: 'sticky_strip', couponCode: '', discountType: 'freeShipping', discountValue: 0, startDate: '2026-01-01', endDate: '2026-12-31', activeStatus: true, deviceTarget: 'both', targetAudience: 'all', priority: 5, impressions: 45000, clicks: 12000, conversions: 3400, revenue: 890000 },
  { _id: '5', title: 'WhatsApp Exclusive Offer', subtitle: 'Get 20% off via WhatsApp', campaignType: 'whatsapp_promo', displayType: 'whatsapp_message', couponCode: 'WHATSAPP20', discountType: 'percentage', discountValue: 20, startDate: '2026-04-10', endDate: '2026-04-30', activeStatus: false, deviceTarget: 'mobile', targetAudience: 'returning_users', priority: 8, impressions: 3200, clicks: 560, conversions: 89, revenue: 23400 },
  { _id: '6', title: 'Exit Intent — Don\'t Go!', subtitle: 'Here\'s 10% off for you', campaignType: 'exit_intent', displayType: 'exit_popup', couponCode: 'STAYHOME10', discountType: 'percentage', discountValue: 10, startDate: '2026-01-01', endDate: '2026-12-31', activeStatus: true, deviceTarget: 'desktop', targetAudience: 'all', priority: 3, impressions: 7800, clicks: 1200, conversions: 234, revenue: 67800 },
];

type CampaignForm = {
  title: string; subtitle: string; description: string; campaignType: string; displayType: string;
  ctaText: string; ctaUrl: string; couponCode: string; discountType: string; discountValue: number;
  minCartValue: number; maxUsage: number; targetAudience: string; deviceTarget: string;
  startDate: string; endDate: string; priority: number; activeStatus: boolean;
  popupDelay: number; popupFrequency: string; festiveTheme: string;
};

const emptyForm: CampaignForm = {
  title: '', subtitle: '', description: '', campaignType: 'hero_banner', displayType: 'hero_banner',
  ctaText: 'Shop Now', ctaUrl: '/products', couponCode: '', discountType: 'percentage', discountValue: 0,
  minCartValue: 0, maxUsage: 0, targetAudience: 'all', deviceTarget: 'both',
  startDate: '', endDate: '', priority: 0, activeStatus: true,
  popupDelay: 5000, popupFrequency: 'once', festiveTheme: '',
};

export default function CampaignsPage() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CampaignForm>(emptyForm);
  const [campaigns, setCampaigns] = useState(demoCampaigns);
  const [search, setSearch] = useState('');

  const filtered = campaigns.filter(c => c.title.toLowerCase().includes(search.toLowerCase()));

  const toggleActive = (id: string) => {
    setCampaigns(prev => prev.map(c => c._id === id ? { ...c, activeStatus: !c.activeStatus } : c));
  };

  const deleteCampaign = (id: string) => {
    setCampaigns(prev => prev.filter(c => c._id !== id));
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Campaign Manager</h1>
          <p className="text-sm text-gray-500 mt-1">Create and manage promotional campaigns</p>
        </div>
        <button onClick={() => { setForm(emptyForm); setShowForm(!showForm); }}
          className="flex items-center gap-2 px-5 py-2.5 bg-charcoal text-white rounded-xl text-sm font-medium hover:bg-gold hover:text-charcoal transition-all">
          <Plus className="w-4 h-4" /> New Campaign
        </button>
      </div>

      {/* Create/Edit Form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
          className="bg-white rounded-2xl p-6 border border-gray-100 mb-6">
          <h3 className="text-lg font-semibold mb-4">Create New Campaign</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-gray-500 mb-1">Campaign Title</label>
              <input type="text" value={form.title} onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" placeholder="e.g., Summer Sale 2026" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Subtitle</label>
              <input type="text" value={form.subtitle} onChange={(e) => setForm(f => ({ ...f, subtitle: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Campaign Type</label>
              <select value={form.campaignType} onChange={(e) => setForm(f => ({ ...f, campaignType: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold">
                {campaignTypes.map(t => <option key={t} value={t}>{t.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Display Type</label>
              <select value={form.displayType} onChange={(e) => setForm(f => ({ ...f, displayType: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold">
                {['hero_banner', 'popup_modal', 'sticky_strip', 'product_badge', 'cart_suggestion', 'checkout_popup', 'exit_popup', 'whatsapp_message', 'mobile_slider', 'category_tile'].map(t =>
                  <option key={t} value={t}>{t.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Coupon Code</label>
              <input type="text" value={form.couponCode} onChange={(e) => setForm(f => ({ ...f, couponCode: e.target.value.toUpperCase() }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" placeholder="e.g., SUMMER50" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Discount Type</label>
              <select value={form.discountType} onChange={(e) => setForm(f => ({ ...f, discountType: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold">
                <option value="percentage">Percentage</option><option value="flat">Flat</option>
                <option value="bogo">BOGO</option><option value="freeShipping">Free Shipping</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Discount Value</label>
              <input type="number" value={form.discountValue} onChange={(e) => setForm(f => ({ ...f, discountValue: Number(e.target.value) }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Start Date</label>
              <input type="date" value={form.startDate} onChange={(e) => setForm(f => ({ ...f, startDate: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">End Date</label>
              <input type="date" value={form.endDate} onChange={(e) => setForm(f => ({ ...f, endDate: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Target Audience</label>
              <select value={form.targetAudience} onChange={(e) => setForm(f => ({ ...f, targetAudience: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold">
                <option value="all">All Users</option><option value="new_users">New Users</option><option value="returning_users">Returning Users</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Device Target</label>
              <select value={form.deviceTarget} onChange={(e) => setForm(f => ({ ...f, deviceTarget: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold">
                <option value="both">Both</option><option value="mobile">Mobile Only</option><option value="desktop">Desktop Only</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Priority</label>
              <input type="number" value={form.priority} onChange={(e) => setForm(f => ({ ...f, priority: Number(e.target.value) }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Min Cart Value</label>
              <input type="number" value={form.minCartValue} onChange={(e) => setForm(f => ({ ...f, minCartValue: Number(e.target.value) }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">CTA Text</label>
              <input type="text" value={form.ctaText} onChange={(e) => setForm(f => ({ ...f, ctaText: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">CTA URL</label>
              <input type="text" value={form.ctaUrl} onChange={(e) => setForm(f => ({ ...f, ctaUrl: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Banner Image</label>
              <input type="file" accept="image/*" className="w-full text-sm file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-gray-100 file:text-gray-500 file:font-medium hover:file:bg-gray-200 cursor-pointer" />
            </div>
          </div>
          <div className="flex gap-3 mt-6">
            <button className="px-6 py-2.5 bg-charcoal text-white rounded-xl text-sm font-medium hover:bg-gold hover:text-charcoal transition-all">
              Create Campaign
            </button>
            <button onClick={() => setShowForm(false)} className="px-6 py-2.5 border border-gray-200 rounded-xl text-sm font-medium hover:border-gray-400 transition-colors">
              Cancel
            </button>
          </div>
        </motion.div>
      )}

      {/* Search */}
      <div className="mb-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search campaigns..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
        </div>
      </div>

      {/* Campaigns Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="text-xs text-gray-500 uppercase tracking-wider">
                <th className="text-left px-4 py-3">Campaign</th>
                <th className="text-left px-4 py-3">Type</th>
                <th className="text-center px-4 py-3">Status</th>
                <th className="text-center px-4 py-3">Target</th>
                <th className="text-right px-4 py-3">Impressions</th>
                <th className="text-right px-4 py-3">CTR</th>
                <th className="text-right px-4 py-3">Conversions</th>
                <th className="text-right px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((c) => {
                const ctr = c.impressions > 0 ? ((c.clicks / c.impressions) * 100).toFixed(1) : '0';
                return (
                  <tr key={c._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3.5">
                      <div>
                        <p className="font-medium text-gray-900">{c.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{c.subtitle}</p>
                        {c.couponCode && (
                          <span className="inline-flex items-center gap-1 mt-1 text-[10px] text-gold font-medium">
                            <Tag className="w-3 h-3" /> {c.couponCode}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-medium capitalize">
                        {c.campaignType.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <button onClick={() => toggleActive(c._id)} className="inline-flex">
                        {c.activeStatus ? (
                          <ToggleRight className="w-6 h-6 text-green-500" />
                        ) : (
                          <ToggleLeft className="w-6 h-6 text-gray-300" />
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <div className="text-[10px]">
                        <span className="px-1.5 py-0.5 bg-gray-100 rounded text-gray-500 capitalize">{c.deviceTarget}</span>
                        <span className="px-1.5 py-0.5 bg-gray-100 rounded text-gray-500 ml-1 capitalize">{c.targetAudience.replace('_', ' ')}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium">{c.impressions.toLocaleString()}</td>
                    <td className="px-4 py-3.5 text-right font-medium">{ctr}%</td>
                    <td className="px-4 py-3.5 text-right font-medium text-green-600">{c.conversions.toLocaleString()}</td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors text-blue-500"><BarChart3 className="w-3.5 h-3.5" /></button>
                        <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400"><Edit2 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => deleteCampaign(c._id)} className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
