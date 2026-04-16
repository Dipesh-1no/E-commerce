const axios = require('axios');
const { WhatsAppNotification } = require('../models/Secondary');

const WHATSAPP_API_URL = 'https://graph.facebook.com/v18.0';

class WhatsAppService {
  constructor() {
    this.token = process.env.WHATSAPP_TOKEN;
    this.phoneId = process.env.WHATSAPP_PHONE_ID;
    this.configured = !!(this.token && this.phoneId);
  }

  async sendMessage(phone, message, messageType = 'support', userId = null, campaignId = null) {
    const notification = await WhatsAppNotification.create({
      user: userId,
      phone,
      messageType,
      messageBody: message,
      campaignId,
      status: 'pending',
    });

    if (!this.configured) {
      console.warn('⚠️  WhatsApp API not configured. Message logged but not sent.');
      notification.status = 'failed';
      notification.error = 'API not configured';
      await notification.save();
      return notification;
    }

    try {
      await axios.post(
        `${WHATSAPP_API_URL}/${this.phoneId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: phone,
          type: 'text',
          text: { body: message },
        },
        { headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json' } }
      );
      notification.status = 'sent';
      notification.sentAt = new Date();
      await notification.save();
      return notification;
    } catch (error) {
      notification.status = 'failed';
      notification.error = error.response?.data?.error?.message || error.message;
      await notification.save();
      throw error;
    }
  }

  async sendOrderConfirmation(phone, orderNumber, totalAmount, userId) {
    const message = `🛍️ *LUXE - Order Confirmed!*\n\nOrder: ${orderNumber}\nAmount: ₹${totalAmount}\n\nThank you for shopping with LUXE! We'll update you when your order ships.\n\nTrack: luxestore.com/account/orders`;
    return this.sendMessage(phone, message, 'order_confirm', userId);
  }

  async sendShippingUpdate(phone, orderNumber, trackingNumber, userId) {
    const message = `📦 *LUXE - Order Shipped!*\n\nOrder: ${orderNumber}\nTracking: ${trackingNumber}\n\nYour order is on its way! 🚚`;
    return this.sendMessage(phone, message, 'shipping_update', userId);
  }

  async sendPromoMessage(phone, promoText, userId, campaignId) {
    return this.sendMessage(phone, promoText, 'promo', userId, campaignId);
  }

  async sendAbandonedCartReminder(phone, userId) {
    const message = `👋 *Hey!*\n\nYou left some amazing items in your cart at LUXE!\n\n🔥 Complete your purchase now and get 10% OFF!\nUse code: *COMEBACK10*\n\nShop now: luxestore.com/cart`;
    return this.sendMessage(phone, message, 'abandoned_cart', userId);
  }

  // ─── UPI Payment QR Message ───
  async sendPaymentQR(phone, orderNumber, totalAmount, upiLink, userId) {
    const message = `💳 *LUXE - Payment Required*\n\nOrder: ${orderNumber}\nAmount: ₹${totalAmount}\n\nPlease pay using UPI:\n${upiLink}\n\nOr scan the QR code shown on the website.\n\nOnce you pay, admin will confirm and your order will be processed! ✅`;

    // If WhatsApp API is not configured, generate a wa.me link for manual sending
    if (!this.configured) {
      const encodedMsg = encodeURIComponent(message);
      const cleanPhone = phone.replace(/[^0-9]/g, '');
      const waLink = `https://wa.me/${cleanPhone}?text=${encodedMsg}`;
      console.log(`📱 WhatsApp Link (send manually): ${waLink}`);

      const notification = await WhatsAppNotification.create({
        user: userId, phone, messageType: 'payment_qr',
        messageBody: message, status: 'pending',
        error: 'API not configured — use wa.me link',
      });
      return { notification, waLink };
    }

    const notification = await this.sendMessage(phone, message, 'payment_qr', userId);
    return { notification, waLink: null };
  }

  // ─── Payment Confirmed Message ───
  async sendPaymentConfirmed(phone, orderNumber, totalAmount, userId) {
    const message = `✅ *LUXE - Payment Confirmed!*\n\nOrder: ${orderNumber}\nAmount: ₹${totalAmount}\n\nYour payment has been received and verified! 🎉\nWe are now processing your order.\n\nYou'll get a notification when it ships! 📦\n\nTrack: luxestore.com/account/orders`;

    if (!this.configured) {
      const encodedMsg = encodeURIComponent(message);
      const cleanPhone = phone.replace(/[^0-9]/g, '');
      const waLink = `https://wa.me/${cleanPhone}?text=${encodedMsg}`;
      console.log(`📱 WhatsApp Link (send manually): ${waLink}`);

      const notification = await WhatsAppNotification.create({
        user: userId, phone, messageType: 'payment_confirmed',
        messageBody: message, status: 'pending',
        error: 'API not configured — use wa.me link',
      });
      return { notification, waLink };
    }

    const notification = await this.sendMessage(phone, message, 'payment_confirmed', userId);
    return { notification, waLink: null };
  }

  async sendCampaignBulk(phones, campaignMessage, campaignId) {
    const results = [];
    for (const phone of phones) {
      try {
        const result = await this.sendMessage(phone, campaignMessage, 'campaign', null, campaignId);
        results.push({ phone, status: 'sent' });
      } catch (error) {
        results.push({ phone, status: 'failed', error: error.message });
      }
      // Rate limit: wait 1 second between messages
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    return results;
  }
}

module.exports = new WhatsAppService();
