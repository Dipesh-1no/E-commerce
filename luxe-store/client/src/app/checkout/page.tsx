'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, CreditCard, CheckCircle, ArrowRight, ArrowLeft, Shield, Lock } from 'lucide-react';
import { useCartStore, useAuthStore } from '@/lib/store';
import { formatPrice, cn } from '@/lib/utils';
import toast from 'react-hot-toast';
import Link from 'next/link';

const steps = [
  { id: 1, label: 'Address', icon: MapPin },
  { id: 2, label: 'Payment', icon: CreditCard },
  { id: 3, label: 'Confirmation', icon: CheckCircle },
];

export default function CheckoutPage() {
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [orderPlaced, setOrderPlaced] = useState(false);
  const { items, subtotal, couponDiscount, clearCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const total = subtotal();
  const shipping = total >= 999 ? 0 : 99;
  const finalTotal = total + shipping - couponDiscount;

  const [address, setAddress] = useState({ fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '' });

  const handlePlaceOrder = () => {
    if (paymentMethod === 'cod') {
      setOrderPlaced(true);
      setStep(3);
      clearCart();
      toast.success('Order placed successfully!');
    } else {
      toast('Razorpay integration will activate with real API keys', { icon: '🔑' });
      setOrderPlaced(true);
      setStep(3);
      clearCart();
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <Lock className="w-16 h-16 text-luxe-300 mx-auto mb-4" />
          <h2 className="font-display text-2xl font-bold mb-2">Login Required</h2>
          <p className="text-sm text-luxe-500 mb-6">Please login to proceed with checkout</p>
          <Link href="/auth/login" className="btn-luxe rounded-xl inline-block">Login to Continue</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Progress */}
        <div className="flex items-center justify-center gap-4 mb-10">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2">
              <div className={cn('w-10 h-10 rounded-full flex items-center justify-center transition-all',
                step >= s.id ? 'bg-gold text-charcoal' : 'bg-luxe-200 text-luxe-400')}>
                <s.icon className="w-4 h-4" />
              </div>
              <span className={cn('text-sm font-medium hidden sm:block', step >= s.id ? 'text-charcoal' : 'text-luxe-400')}>
                {s.label}
              </span>
              {i < steps.length - 1 && <div className={cn('w-12 sm:w-20 h-0.5 mx-2', step > s.id ? 'bg-gold' : 'bg-luxe-200')} />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Step 1: Address */}
            {step === 1 && (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-2xl p-6 sm:p-8 luxe-shadow">
                <h2 className="font-display text-xl font-semibold mb-6">Shipping Address</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-luxe-500 mb-1.5">Full Name</label>
                    <input type="text" value={address.fullName} onChange={(e) => setAddress(a => ({ ...a, fullName: e.target.value }))}
                      className="w-full px-4 py-3 border border-luxe-200 rounded-xl text-sm focus:outline-none focus:border-gold" placeholder="John Doe" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-luxe-500 mb-1.5">Phone Number</label>
                    <input type="tel" value={address.phone} onChange={(e) => setAddress(a => ({ ...a, phone: e.target.value }))}
                      className="w-full px-4 py-3 border border-luxe-200 rounded-xl text-sm focus:outline-none focus:border-gold" placeholder="+91 98765 43210" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-luxe-500 mb-1.5">Address Line 1</label>
                    <input type="text" value={address.line1} onChange={(e) => setAddress(a => ({ ...a, line1: e.target.value }))}
                      className="w-full px-4 py-3 border border-luxe-200 rounded-xl text-sm focus:outline-none focus:border-gold" placeholder="House/Flat No., Building Name" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-luxe-500 mb-1.5">Address Line 2</label>
                    <input type="text" value={address.line2} onChange={(e) => setAddress(a => ({ ...a, line2: e.target.value }))}
                      className="w-full px-4 py-3 border border-luxe-200 rounded-xl text-sm focus:outline-none focus:border-gold" placeholder="Street, Area, Landmark" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-luxe-500 mb-1.5">City</label>
                    <input type="text" value={address.city} onChange={(e) => setAddress(a => ({ ...a, city: e.target.value }))}
                      className="w-full px-4 py-3 border border-luxe-200 rounded-xl text-sm focus:outline-none focus:border-gold" placeholder="Mumbai" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-luxe-500 mb-1.5">State</label>
                    <input type="text" value={address.state} onChange={(e) => setAddress(a => ({ ...a, state: e.target.value }))}
                      className="w-full px-4 py-3 border border-luxe-200 rounded-xl text-sm focus:outline-none focus:border-gold" placeholder="Maharashtra" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-luxe-500 mb-1.5">Pincode</label>
                    <input type="text" value={address.pincode} onChange={(e) => setAddress(a => ({ ...a, pincode: e.target.value }))}
                      className="w-full px-4 py-3 border border-luxe-200 rounded-xl text-sm focus:outline-none focus:border-gold" placeholder="400001" />
                  </div>
                </div>
                <button onClick={() => setStep(2)}
                  className="mt-6 w-full py-3.5 bg-charcoal text-white rounded-xl font-medium tracking-wider flex items-center justify-center gap-2 hover:bg-gold hover:text-charcoal transition-all text-sm uppercase">
                  Continue to Payment <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-2xl p-6 sm:p-8 luxe-shadow">
                <h2 className="font-display text-xl font-semibold mb-6">Payment Method</h2>
                <div className="space-y-3">
                  <button onClick={() => setPaymentMethod('razorpay')}
                    className={cn('w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left',
                      paymentMethod === 'razorpay' ? 'border-gold bg-gold/5' : 'border-luxe-200 hover:border-gold')}>
                    <div className={cn('w-5 h-5 rounded-full border-2 flex items-center justify-center',
                      paymentMethod === 'razorpay' ? 'border-gold' : 'border-luxe-300')}>
                      {paymentMethod === 'razorpay' && <div className="w-3 h-3 rounded-full bg-gold" />}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Pay Online (Razorpay)</p>
                      <p className="text-xs text-luxe-400 mt-0.5">UPI, Credit/Debit Card, Net Banking, Wallets</p>
                    </div>
                    <CreditCard className="w-5 h-5 text-luxe-400 ml-auto" />
                  </button>
                  <button onClick={() => setPaymentMethod('cod')}
                    className={cn('w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left',
                      paymentMethod === 'cod' ? 'border-gold bg-gold/5' : 'border-luxe-200 hover:border-gold')}>
                    <div className={cn('w-5 h-5 rounded-full border-2 flex items-center justify-center',
                      paymentMethod === 'cod' ? 'border-gold' : 'border-luxe-300')}>
                      {paymentMethod === 'cod' && <div className="w-3 h-3 rounded-full bg-gold" />}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Cash on Delivery</p>
                      <p className="text-xs text-luxe-400 mt-0.5">Pay when you receive your order</p>
                    </div>
                  </button>
                </div>
                <div className="flex gap-3 mt-6">
                  <button onClick={() => setStep(1)} className="px-6 py-3.5 border border-luxe-200 rounded-xl text-sm font-medium flex items-center gap-2 hover:border-gold transition-colors">
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <button onClick={handlePlaceOrder}
                    className="flex-1 py-3.5 bg-charcoal text-white rounded-xl font-medium tracking-wider flex items-center justify-center gap-2 hover:bg-gold hover:text-charcoal transition-all text-sm uppercase">
                    <Shield className="w-4 h-4" /> Place Order — {formatPrice(finalTotal)}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Confirmation */}
            {step === 3 && orderPlaced && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-2xl p-8 sm:p-12 luxe-shadow text-center">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10 text-green-600" />
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-charcoal mb-2">Order Confirmed! 🎉</h2>
                <p className="text-sm text-luxe-500 mb-1">Thank you for shopping with LUXE</p>
                <p className="text-xs text-luxe-400 mb-6">Order #LX{Date.now().toString().slice(-8)} • Confirmation sent to your email</p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link href="/account?tab=orders" className="btn-luxe rounded-xl">Track Your Order</Link>
                  <Link href="/products" className="btn-luxe-outline rounded-xl">Continue Shopping</Link>
                </div>
              </motion.div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 luxe-shadow sticky top-24">
              <h3 className="font-display text-lg font-semibold mb-4">Order Summary</h3>
              <div className="space-y-3 max-h-60 overflow-y-auto mb-4">
                {items.map((item) => (
                  <div key={item._id} className="flex gap-3">
                    <div className="w-14 h-16 rounded-lg overflow-hidden bg-luxe-100 flex-shrink-0">
                      <img src={item.image || '/placeholder.jpg'} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.name}</p>
                      <p className="text-xs text-luxe-400">Size: {item.size} × {item.quantity}</p>
                      <p className="text-sm font-semibold mt-0.5">{formatPrice((item.salePrice || item.price) * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-luxe-200 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-luxe-500"><span>Subtotal</span><span>{formatPrice(total)}</span></div>
                <div className="flex justify-between text-luxe-500">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
                </div>
                {couponDiscount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(couponDiscount)}</span></div>}
                <div className="flex justify-between text-base font-bold pt-2 border-t border-luxe-200">
                  <span>Total</span><span>{formatPrice(finalTotal)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
