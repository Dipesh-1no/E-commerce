'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, X, Save, Upload, Loader2, Package } from 'lucide-react';
import { productAPI } from '@/lib/api';
import { formatPrice, cn } from '@/lib/utils';
import toast from 'react-hot-toast';

interface ProductItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  category: string;
  price: number;
  salePrice: number | null;
  totalStock: number;
  sold: number;
  active: boolean;
  featured: boolean;
  isNew: boolean;
  isTrending: boolean;
  material: string;
  images: { url: string; publicId: string }[];
  variants: { size: string; color: string; stock: number }[];
  tags: string[];
}

const emptyProduct: Partial<ProductItem> = {
  name: '', description: '', shortDescription: '', category: 'men',
  price: 0, salePrice: null, material: '', featured: false, isNew: true,
  isTrending: false, active: true, tags: [], variants: [{ size: 'M', color: '', stock: 10 }],
};

export default function AdminProductsPage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState<Partial<ProductItem> | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreview, setImagePreview] = useState<string[]>([]);

  // Delete confirmation
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // ─── Load Products ───
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params: any = { limit: 100 };
      if (categoryFilter) params.category = categoryFilter;
      const res = await productAPI.getAll(params);
      setProducts(res.data.products);
    } catch (err: any) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [categoryFilter]);

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  // ─── Open Edit Modal ───
  const openEdit = (product: ProductItem) => {
    setEditProduct({ ...product });
    setIsNewProduct(false);
    setImageFiles([]);
    setImagePreview(product.images?.map(img => img.url) || []);
    setShowModal(true);
  };

  // ─── Open Add New Modal ───
  const openNew = () => {
    setEditProduct({ ...emptyProduct });
    setIsNewProduct(true);
    setImageFiles([]);
    setImagePreview([]);
    setShowModal(true);
  };

  // ─── Handle Image Upload ───
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setImageFiles(prev => [...prev, ...files]);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(prev => [...prev, reader.result as string]);
      reader.readAsDataURL(file);
    });
  };

  // ─── Save Product ───
  const handleSave = async () => {
    if (!editProduct?.name || !editProduct?.description || !editProduct?.price) {
      toast.error('Name, description aur price required hain');
      return;
    }
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', editProduct.name || '');
      formData.append('description', editProduct.description || '');
      formData.append('shortDescription', editProduct.shortDescription || '');
      formData.append('category', editProduct.category || 'men');
      formData.append('price', String(editProduct.price || 0));
      if (editProduct.salePrice) formData.append('salePrice', String(editProduct.salePrice));
      formData.append('material', editProduct.material || '');
      formData.append('featured', String(editProduct.featured || false));
      formData.append('isNew', String(editProduct.isNew || false));
      formData.append('isTrending', String(editProduct.isTrending || false));
      formData.append('active', String(editProduct.active !== false));
      if (editProduct.tags?.length) formData.append('tags', editProduct.tags.join(','));
      if (editProduct.variants?.length) formData.append('variants', JSON.stringify(editProduct.variants));

      // Append image files
      imageFiles.forEach(file => formData.append('images', file));

      if (isNewProduct) {
        await productAPI.create(formData);
        toast.success('Product created! ✅');
      } else {
        await productAPI.update(editProduct._id!, formData);
        toast.success('Product updated! ✅');
      }

      setShowModal(false);
      fetchProducts();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  // ─── Delete Product ───
  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await productAPI.delete(deleteId);
      toast.success('Product deleted');
      setDeleteId(null);
      fetchProducts();
    } catch (err: any) {
      toast.error('Delete failed');
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500 mt-1">{products.length} products total</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 px-5 py-2.5 bg-charcoal text-white rounded-xl text-sm font-medium hover:bg-gold hover:text-charcoal transition-all">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      <div className="flex gap-3 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
        </div>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold">
          <option value="">All Categories</option>
          <option value="men">Men</option>
          <option value="women">Women</option>
          <option value="kids">Kids</option>
          <option value="accessories">Accessories</option>
          <option value="footwear">Footwear</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-6 h-6 animate-spin text-gold" />
            <span className="ml-3 text-sm text-gray-500">Loading products...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <Package className="w-12 h-12 mb-3" />
            <p className="text-sm">No products found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr className="text-xs text-gray-500 uppercase tracking-wider">
                  <th className="text-left px-4 py-3">Product</th>
                  <th className="text-left px-4 py-3">Category</th>
                  <th className="text-right px-4 py-3">MRP</th>
                  <th className="text-right px-4 py-3">Sale Price</th>
                  <th className="text-right px-4 py-3">Stock</th>
                  <th className="text-right px-4 py-3">Sold</th>
                  <th className="text-center px-4 py-3">Status</th>
                  <th className="text-right px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100">
                          {p.images?.[0]?.url ? (
                            <img src={p.images[0].url} alt={p.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300"><Package className="w-5 h-5" /></div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{p.name}</p>
                          {p.featured && <span className="text-[10px] text-gold font-medium">★ Featured</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 capitalize text-gray-600">{p.category}</td>
                    <td className="px-4 py-3 text-right text-gray-500">{formatPrice(p.price)}</td>
                    <td className="px-4 py-3 text-right font-medium text-green-600">
                      {p.salePrice ? formatPrice(p.salePrice) : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={cn('font-medium', p.totalStock <= 5 ? 'text-red-500' : 'text-gray-900')}>{p.totalStock}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium">{p.sold}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={cn('px-2 py-1 rounded-full text-[10px] font-medium', p.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500')}>
                        {p.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button onClick={() => openEdit(p)} className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors text-blue-500" title="Edit">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => setDeleteId(p._id)} className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-red-400" title="Delete">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ═══════════════ EDIT/ADD MODAL ═══════════════ */}
      <AnimatePresence>
        {showModal && editProduct && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowModal(false)} />
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
              className="fixed inset-4 sm:inset-auto sm:top-[5%] sm:left-1/2 sm:-translate-x-1/2 sm:w-[700px] sm:max-h-[90vh] bg-white rounded-2xl shadow-2xl z-50 overflow-y-auto">
              <div className="sticky top-0 bg-white z-10 px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">{isNewProduct ? '➕ Add New Product' : '✏️ Edit Product'}</h2>
                <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
              </div>

              <div className="p-6 space-y-5">
                {/* Name */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Product Name *</label>
                  <input type="text" value={editProduct.name || ''} onChange={(e) => setEditProduct(p => ({ ...p!, name: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" placeholder="Premium Linen Shirt" />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Description *</label>
                  <textarea rows={3} value={editProduct.description || ''} onChange={(e) => setEditProduct(p => ({ ...p!, description: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold resize-none" placeholder="Product description..." />
                </div>

                {/* Short Description */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Short Description</label>
                  <input type="text" value={editProduct.shortDescription || ''} onChange={(e) => setEditProduct(p => ({ ...p!, shortDescription: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" />
                </div>

                {/* Prices */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">Actual Price / MRP (₹) *</label>
                    <input type="number" value={editProduct.price || ''} onChange={(e) => setEditProduct(p => ({ ...p!, price: Number(e.target.value) }))}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" placeholder="2499" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">Current / Sale Price (₹)</label>
                    <input type="number" value={editProduct.salePrice || ''} onChange={(e) => setEditProduct(p => ({ ...p!, salePrice: e.target.value ? Number(e.target.value) : null }))}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" placeholder="1799 (empty = no sale)" />
                  </div>
                </div>

                {/* Category & Material */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">Category *</label>
                    <select value={editProduct.category || 'men'} onChange={(e) => setEditProduct(p => ({ ...p!, category: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold">
                      <option value="men">Men</option>
                      <option value="women">Women</option>
                      <option value="kids">Kids</option>
                      <option value="accessories">Accessories</option>
                      <option value="footwear">Footwear</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">Material</label>
                    <input type="text" value={editProduct.material || ''} onChange={(e) => setEditProduct(p => ({ ...p!, material: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" placeholder="100% Cotton" />
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Tags (comma separated)</label>
                  <input type="text" value={editProduct.tags?.join(', ') || ''} onChange={(e) => setEditProduct(p => ({ ...p!, tags: e.target.value.split(',').map(t => t.trim()) }))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gold" placeholder="premium, cotton, casual" />
                </div>

                {/* Toggles */}
                <div className="flex gap-6 flex-wrap">
                  {[
                    { key: 'featured', label: '★ Featured' },
                    { key: 'isNew', label: '🆕 New' },
                    { key: 'isTrending', label: '🔥 Trending' },
                    { key: 'active', label: '✅ Active' },
                  ].map(({ key, label }) => (
                    <label key={key} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={!!(editProduct as any)[key]}
                        onChange={(e) => setEditProduct(p => ({ ...p!, [key]: e.target.checked }))}
                        className="w-4 h-4 rounded border-gray-300 text-gold focus:ring-gold" />
                      <span className="text-sm text-gray-700">{label}</span>
                    </label>
                  ))}
                </div>

                {/* Image Upload */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Images</label>
                  <div className="flex gap-3 flex-wrap mb-3">
                    {imagePreview.map((src, i) => (
                      <div key={i} className="w-20 h-20 rounded-xl overflow-hidden border border-gray-200 relative group">
                        <img src={src} alt="" className="w-full h-full object-cover" />
                        <button onClick={() => {
                          setImagePreview(prev => prev.filter((_, idx) => idx !== i));
                          setImageFiles(prev => prev.filter((_, idx) => idx !== i));
                        }}
                          className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <X className="w-4 h-4 text-white" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <label className="flex items-center gap-2 px-4 py-3 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-gold transition-colors">
                    <Upload className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-500">Upload images</span>
                    <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageChange} />
                  </label>
                </div>

                {/* Variants */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Variants (Size / Color / Stock)</label>
                  {(editProduct.variants || []).map((v, i) => (
                    <div key={i} className="flex gap-2 mb-2">
                      <input type="text" value={v.size} onChange={(e) => {
                        const vars = [...(editProduct.variants || [])];
                        vars[i] = { ...vars[i], size: e.target.value };
                        setEditProduct(p => ({ ...p!, variants: vars }));
                      }} placeholder="Size" className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-gold" />
                      <input type="text" value={v.color} onChange={(e) => {
                        const vars = [...(editProduct.variants || [])];
                        vars[i] = { ...vars[i], color: e.target.value };
                        setEditProduct(p => ({ ...p!, variants: vars }));
                      }} placeholder="Color" className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-gold" />
                      <input type="number" value={v.stock} onChange={(e) => {
                        const vars = [...(editProduct.variants || [])];
                        vars[i] = { ...vars[i], stock: Number(e.target.value) };
                        setEditProduct(p => ({ ...p!, variants: vars }));
                      }} placeholder="Stock" className="w-20 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-gold" />
                      <button onClick={() => {
                        const vars = (editProduct.variants || []).filter((_, idx) => idx !== i);
                        setEditProduct(p => ({ ...p!, variants: vars }));
                      }} className="p-2 text-red-400 hover:bg-red-50 rounded-lg"><X className="w-4 h-4" /></button>
                    </div>
                  ))}
                  <button onClick={() => setEditProduct(p => ({ ...p!, variants: [...(p?.variants || []), { size: '', color: '', stock: 0 }] }))}
                    className="text-xs text-gold font-medium hover:underline mt-1">+ Add Variant</button>
                </div>
              </div>

              {/* Save Button */}
              <div className="sticky bottom-0 bg-white px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
                <button onClick={() => setShowModal(false)} className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50">Cancel</button>
                <button onClick={handleSave} disabled={saving}
                  className="flex items-center gap-2 px-6 py-2.5 bg-charcoal text-white rounded-xl text-sm font-medium hover:bg-gold hover:text-charcoal transition-all disabled:opacity-50">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ═══════════════ DELETE CONFIRMATION ═══════════════ */}
      <AnimatePresence>
        {deleteId && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50" onClick={() => setDeleteId(null)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-white rounded-2xl shadow-2xl z-50 p-6 text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Product?</h3>
              <p className="text-sm text-gray-500 mb-6">Ye action undo nahi ho sakta. Kya aap sure hain?</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium">Cancel</button>
                <button onClick={handleDelete} className="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600">Delete</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
