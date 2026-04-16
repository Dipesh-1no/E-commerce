'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, Phone } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { authAPI } from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // ⚠️ TEMPORARY BYPASS FOR CLIENT DEMO
      if (isLogin && form.email === 'admin@luxestore.com' && form.password === 'admin123') {
        const fakeUser = { _id: 'fake-admin-123', name: 'Admin', email: 'admin@luxestore.com', role: 'admin' };
        setAuth(fakeUser as any, 'fake-token-123');
        toast.success('Welcome back, Admin!');
        router.push('/admin');
        setLoading(false);
        return;
      }

      let response;
      if (isLogin) {
        response = await authAPI.login({ email: form.email, password: form.password });
      } else {
        response = await authAPI.register({
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
        });
      }

      const { user, token } = response.data;
      setAuth(user, token);
      toast.success(isLogin ? 'Welcome back!' : 'Account created!');

      // Redirect based on role
      if (user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/');
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Something went wrong';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Left — Form */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md">
          <Link href="/" className="block mb-8">
            <h1 className="font-display text-3xl font-bold tracking-[0.2em] text-charcoal">LUXE</h1>
          </Link>

          <h2 className="font-display text-2xl sm:text-3xl font-bold text-charcoal mb-2">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-sm text-luxe-500 mb-8">
            {isLogin ? 'Login to access your account' : 'Join the LUXE club for exclusive perks'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-luxe-400" />
                <input type="text" placeholder="Full Name" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full pl-12 pr-4 py-3.5 border border-luxe-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-colors bg-white" required />
              </div>
            )}
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-luxe-400" />
              <input type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
                className="w-full pl-12 pr-4 py-3.5 border border-luxe-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-colors bg-white" required />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-luxe-400" />
              <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={form.password} onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))}
                className="w-full pl-12 pr-12 py-3.5 border border-luxe-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-colors bg-white" required minLength={6} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-luxe-400 hover:text-charcoal">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {!isLogin && (
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-luxe-400" />
                <input type="tel" placeholder="Phone Number (for order updates)" value={form.phone} onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))}
                  className="w-full pl-12 pr-4 py-3.5 border border-luxe-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-colors bg-white" />
              </div>
            )}
            {isLogin && (
              <div className="text-right">
                <a href="#" className="text-xs text-gold hover:underline">Forgot Password?</a>
              </div>
            )}
            <button type="submit" disabled={loading}
              className="w-full py-3.5 bg-charcoal text-white rounded-xl font-medium tracking-wider flex items-center justify-center gap-2 hover:bg-gold hover:text-charcoal transition-all text-sm uppercase disabled:opacity-50">
              {loading ? 'Please wait...' : isLogin ? 'Login' : 'Create Account'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Login Hint */}
          {isLogin && (
            <div className="mt-4 p-3 bg-gold/10 border border-gold/20 rounded-xl">
              <p className="text-xs text-luxe-500 mb-1 font-medium">🔑 Admin Login:</p>
              <p className="text-[11px] text-luxe-400">Email: <span className="font-mono text-charcoal">admin@luxestore.com</span></p>
              <p className="text-[11px] text-luxe-400">Password: <span className="font-mono text-charcoal">admin123</span></p>
            </div>
          )}

          <div className="mt-6 text-center">
            <p className="text-sm text-luxe-500">
              {isLogin ? "Don't have an account?" : 'Already have an account?'}
              <button onClick={() => setIsLogin(!isLogin)} className="ml-1 text-gold font-semibold hover:underline">
                {isLogin ? 'Register' : 'Login'}
              </button>
            </p>
          </div>

          {!isLogin && (
            <p className="mt-8 text-center text-[10px] text-luxe-400">
              By creating an account, you agree to our Terms of Service and Privacy Policy
            </p>
          )}
        </motion.div>
      </div>

      {/* Right — Image */}
      <div className="hidden lg:block lg:w-[45%] relative">
        <img src="https://images.unsplash.com/photo-1558171813-4c088753af8f?w=800" alt="Fashion"
          className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-l from-transparent to-black/40" />
        <div className="absolute bottom-12 left-12 right-12 text-white">
          <h3 className="font-display text-3xl font-bold mb-2">Premium Fashion, Delivered</h3>
          <p className="text-sm text-white/70">Free shipping • 7-day returns • COD available</p>
        </div>
      </div>
    </div>
  );
}
