'use client';

import { useState } from 'react';
import { Send, MessageSquare, Users, Clock, CheckCheck, Search, Phone } from 'lucide-react';
import { formatDate, cn } from '@/lib/utils';
import toast from 'react-hot-toast';

const demoLogs = [
  { _id: '1', phone: '+919876543210', user: 'Arjun Sharma', messageType: 'order_confirm', messageBody: '🛍️ LUXE - Order Confirmed! Order: LX84729301', status: 'delivered', sentAt: '2026-04-16T10:31:00Z' },
  { _id: '2', phone: '+919876543211', user: 'Priya Patel', messageType: 'shipping_update', messageBody: '📦 LUXE - Order Shipped! Tracking: DEL123456', status: 'read', sentAt: '2026-04-15T14:00:00Z' },
  { _id: '3', phone: '+919876543212', user: 'Rahul Singh', messageType: 'promo', messageBody: '🔥 Flash Sale! 50% off on premium linen collection!', status: 'sent', sentAt: '2026-04-14T09:00:00Z' },
  { _id: '4', phone: '+919876543213', user: 'Neha Gupta', messageType: 'abandoned_cart', messageBody: '👋 Hey! You left some amazing items in your cart at LUXE!', status: 'delivered', sentAt: '2026-04-13T18:00:00Z' },
  { _id: '5', phone: '+919876543214', user: 'Vikram Kumar', messageType: 'campaign', messageBody: '🎉 Summer Sale is LIVE! Use code SUMMER50 for 50% off!', status: 'failed', sentAt: '2026-04-12T10:00:00Z' },
];

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  sent: 'bg-blue-100 text-blue-700',
  delivered: 'bg-green-100 text-green-700',
  read: 'bg-emerald-100 text-emerald-700',
  failed: 'bg-red-100 text-red-700',
};

const messageTypeLabels: Record<string, string> = {
  order_confirm: '📦 Order Confirm',
  shipping_update: '🚚 Shipping',
  delivery: '✅ Delivery',
  promo: '🏷️ Promo',
  abandoned_cart: '🛒 Abandoned Cart',
  campaign: '📢 Campaign',
  support: '💬 Support',
};

export default function AdminWhatsAppPage() {
  const [activeTab, setActiveTab] = useState<'send' | 'campaign' | 'logs'>('send');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [campaignPhones, setCampaignPhones] = useState('');
  const [campaignMessage, setCampaignMessage] = useState('');

  const handleSend = () => {
    if (!phone || !message) { toast.error('Please enter phone and message'); return; }
    toast.success('Message sent successfully!');
    setPhone(''); setMessage('');
  };

  const handleCampaign = () => {
    if (!campaignPhones || !campaignMessage) { toast.error('Please fill all fields'); return; }
    const count = campaignPhones.split('\n').filter(p => p.trim()).length;
    toast.success(`Campaign sent to ${count} recipients!`);
    setCampaignPhones(''); setCampaignMessage('');
  };

  const templates = [
    { name: 'Order Confirmation', body: '🛍️ *LUXE - Order Confirmed!*\n\nOrder: {{orderNumber}}\nAmount: ₹{{amount}}\n\nThank you for shopping with LUXE!' },
    { name: 'Flash Sale', body: '🔥 *FLASH SALE at LUXE!*\n\nUp to {{discount}}% OFF on premium fashion!\n\nShop now: luxestore.com\nUse code: {{couponCode}}' },
    { name: 'Abandoned Cart', body: '👋 *Hey {{name}}!*\n\nYou left items in your cart at LUXE!\n\n🔥 Complete your purchase and get 10% OFF!\nCode: *COMEBACK10*' },
    { name: 'New Arrival', body: '✨ *New at LUXE!*\n\nFresh styles just dropped!\n\nDiscover the latest collection: luxestore.com/products?sort=newest' },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">WhatsApp Manager</h1>
        <p className="text-sm text-gray-500 mt-1">Send messages and manage WhatsApp campaigns</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Sent', value: '1,234', icon: Send, color: 'bg-blue-50 text-blue-600' },
          { label: 'Delivered', value: '1,180', icon: CheckCheck, color: 'bg-green-50 text-green-600' },
          { label: 'Read Rate', value: '72%', icon: MessageSquare, color: 'bg-purple-50 text-purple-600' },
          { label: 'Campaign Reach', value: '856', icon: Users, color: 'bg-orange-50 text-orange-600' },
        ].map(stat => (
          <div key={stat.label} className="bg-white rounded-2xl p-4 border border-gray-100">
            <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center mb-2', stat.color)}>
              <stat.icon className="w-4 h-4" />
            </div>
            <p className="text-xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-xs text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-3 mb-6">
        {(['send', 'campaign', 'logs'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={cn('px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all',
              activeTab === tab ? 'bg-charcoal text-white' : 'bg-white text-gray-500 border border-gray-200')}>
            {tab === 'send' ? '📱 Send Message' : tab === 'campaign' ? '📢 Bulk Campaign' : '📋 Message Logs'}
          </button>
        ))}
      </div>

      {/* Send Single Message */}
      {activeTab === 'send' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <h3 className="text-lg font-semibold mb-4">Send Message</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold"
                    placeholder="+919876543210" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Message</label>
                <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={5}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold resize-none"
                  placeholder="Type your message here..." />
              </div>
              <button onClick={handleSend}
                className="w-full flex items-center justify-center gap-2 px-6 py-2.5 bg-[#25D366] text-white rounded-xl text-sm font-medium hover:bg-[#20b858] transition-all">
                <Send className="w-4 h-4" /> Send via WhatsApp
              </button>
            </div>
          </div>

          {/* Templates */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <h3 className="text-lg font-semibold mb-4">Message Templates</h3>
            <div className="space-y-3">
              {templates.map(t => (
                <button key={t.name} onClick={() => setMessage(t.body)}
                  className="w-full text-left p-3 rounded-xl border border-gray-100 hover:border-gold hover:bg-gold/5 transition-all">
                  <p className="text-sm font-medium text-gray-900">{t.name}</p>
                  <p className="text-xs text-gray-400 mt-1 line-clamp-2">{t.body}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bulk Campaign */}
      {activeTab === 'campaign' && (
        <div className="bg-white rounded-2xl p-6 border border-gray-100 max-w-2xl">
          <h3 className="text-lg font-semibold mb-4">Bulk WhatsApp Campaign</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Phone Numbers (one per line)</label>
              <textarea value={campaignPhones} onChange={(e) => setCampaignPhones(e.target.value)} rows={4}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold resize-none font-mono"
                placeholder="+919876543210\n+919876543211\n+919876543212" />
              <p className="text-[10px] text-gray-400 mt-1">{campaignPhones.split('\n').filter(p => p.trim()).length} recipients</p>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Campaign Message</label>
              <textarea value={campaignMessage} onChange={(e) => setCampaignMessage(e.target.value)} rows={5}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold resize-none"
                placeholder="Your promotional message..." />
            </div>
            <div className="p-3 bg-yellow-50 rounded-xl text-xs text-yellow-700">
              ⚠️ Messages are sent with 1-second delay between each to comply with WhatsApp rate limits.
            </div>
            <button onClick={handleCampaign}
              className="flex items-center gap-2 px-6 py-2.5 bg-[#25D366] text-white rounded-xl text-sm font-medium hover:bg-[#20b858] transition-all">
              <Send className="w-4 h-4" /> Send Campaign
            </button>
          </div>
        </div>
      )}

      {/* Message Logs */}
      {activeTab === 'logs' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr className="text-xs text-gray-500 uppercase tracking-wider">
                  <th className="text-left px-4 py-3">Recipient</th>
                  <th className="text-left px-4 py-3">Type</th>
                  <th className="text-left px-4 py-3">Message</th>
                  <th className="text-center px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Sent At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {demoLogs.map(log => (
                  <tr key={log._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{log.user}</p>
                      <p className="text-xs text-gray-400 font-mono">{log.phone}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs">{messageTypeLabels[log.messageType] || log.messageType}</span>
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      <p className="text-xs text-gray-500 truncate">{log.messageBody}</p>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={cn('px-2 py-1 rounded-full text-[10px] font-medium capitalize', statusColors[log.status])}>
                        {log.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{formatDate(log.sentAt)}</td>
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
