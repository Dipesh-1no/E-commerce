'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, ShoppingBag, Trash2, Tag, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useCartStore } from '@/lib/store';
import { formatPrice, cn } from '@/lib/utils';
import { useState } from 'react';

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, couponCode, couponDiscount, clearCoupon, subtotal, itemCount } = useCartStore();
  const [couponInput, setCouponInput] = useState('');
  const total = subtotal();
  const count = itemCount();
  const shippingCharge = total >= 999 ? 0 : 99;
  const finalTotal = total + shippingCharge - couponDiscount;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-[80]" onClick={closeCart} />
          
          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-cream z-[90] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-luxe-200">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5" />
                <h2 className="font-display text-xl font-semibold">Shopping Bag</h2>
                <span className="text-sm text-luxe-500">({count})</span>
              </div>
              <button onClick={closeCart} className="p-2 hover:bg-luxe-100 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <ShoppingBag className="w-16 h-16 text-luxe-300 mb-4" />
                  <h3 className="font-display text-xl mb-2">Your bag is empty</h3>
                  <p className="text-sm text-luxe-500 mb-6">Looks like you haven&apos;t added anything yet</p>
                  <button onClick={closeCart} className="btn-luxe">Continue Shopping</button>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <motion.div key={item._id} layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }} className="flex gap-4 bg-white p-3 rounded-xl">
                      {/* Image */}
                      <div className="w-20 h-24 rounded-lg overflow-hidden bg-luxe-100 flex-shrink-0">
                        <img src={item.image || '/placeholder.jpg'} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium truncate">{item.name}</h4>
                        <p className="text-xs text-luxe-500 mt-0.5">Size: {item.size} {item.color && `• ${item.color}`}</p>
                        <div className="flex items-baseline gap-2 mt-1">
                          <span className="text-sm font-semibold">{formatPrice(item.salePrice || item.price)}</span>
                          {item.salePrice && <span className="text-xs text-gray-400 line-through">{formatPrice(item.price)}</span>}
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center border border-luxe-200 rounded-lg">
                            <button onClick={() => updateQuantity(item._id, item.quantity - 1)}
                              className="p-1.5 hover:bg-luxe-100 transition-colors rounded-l-lg">
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-3 text-sm font-medium">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item._id, item.quantity + 1)}
                              className="p-1.5 hover:bg-luxe-100 transition-colors rounded-r-lg">
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button onClick={() => removeItem(item._id)} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-luxe-200 px-6 py-5 space-y-4 bg-white">
                {/* Coupon */}
                {couponCode ? (
                  <div className="flex items-center justify-between px-4 py-2.5 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium text-green-700">{couponCode}</span>
                      <span className="text-xs text-green-600">-{formatPrice(couponDiscount)}</span>
                    </div>
                    <button onClick={clearCoupon} className="text-xs text-red-500 hover:text-red-700">Remove</button>
                  </div>
                ) : null}

                {/* Free shipping progress */}
                {total < 999 && (
                  <div className="text-center">
                    <p className="text-xs text-luxe-500">Add <span className="font-semibold text-gold">{formatPrice(999 - total)}</span> more for free shipping!</p>
                    <div className="w-full h-1.5 bg-luxe-200 rounded-full mt-1.5 overflow-hidden">
                      <div className="h-full bg-gold rounded-full transition-all" style={{ width: `${Math.min((total / 999) * 100, 100)}%` }} />
                    </div>
                  </div>
                )}

                {/* Totals */}
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-luxe-600">
                    <span>Subtotal</span><span>{formatPrice(total)}</span>
                  </div>
                  <div className="flex justify-between text-luxe-600">
                    <span>Shipping</span>
                    <span className={shippingCharge === 0 ? 'text-green-600 font-medium' : ''}>{shippingCharge === 0 ? 'FREE' : formatPrice(shippingCharge)}</span>
                  </div>
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span><span>-{formatPrice(couponDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-semibold pt-2 border-t border-luxe-200">
                    <span>Total</span><span>{formatPrice(finalTotal)}</span>
                  </div>
                </div>

                <Link href="/checkout" onClick={closeCart}
                  className="flex items-center justify-center gap-2 w-full py-3.5 bg-charcoal text-white font-medium tracking-wider uppercase text-sm rounded-xl hover:bg-gold hover:text-charcoal transition-all">
                  Checkout <ArrowRight className="w-4 h-4" />
                </Link>
                <p className="text-center text-[10px] text-luxe-400">Free returns • COD available • Secure checkout</p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
