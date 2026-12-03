'use client';

import { useMemo, useState } from 'react';
import { Edit, Trash2, Eye, AlertTriangle, X, Search, Filter, RefreshCw, Package } from 'lucide-react';
import Link from 'next/link';

const money = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(Number(value) || 0);

export default function ProductTable({ initialProducts = [], categories = [] }) {
  const [products, setProducts] = useState(initialProducts);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [productToDelete, setProductToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const filteredProducts = useMemo(() => products.filter((item) => {
    const matchesQuery = [item.ten_san_pham, item.sku, item.slug].join(' ').toLowerCase().includes(query.trim().toLowerCase());
    const matchesCategory = categoryFilter === 'all' || String(item.id_danh_muc) === categoryFilter;
    const quantity = Number(item.so_luong_ton_kho || 0);
    const matchesStock = stockFilter === 'all' || (stockFilter === 'low' && quantity <= 5) || (stockFilter === 'available' && quantity > 5) || (stockFilter === 'out' && quantity <= 0);
    return matchesQuery && matchesCategory && matchesStock;
  }), [products, query, categoryFilter, stockFilter]);

  const handleDelete = async () => {
    if (!productToDelete) return;
    setBusy(true); setMessage('');
    try {
      const response = await fetch(`http://localhost:4000/san_pham/${productToDelete.id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Không thể xóa sản phẩm.');
      setProducts((current) => current.filter((item) => String(item.id) !== String(productToDelete.id)));
      await fetch('http://localhost:4000/nhat_ky_hoat_dong', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hanh_dong: 'Xóa sản phẩm', doi_tuong: 'Sản phẩm', doi_tuong_id: productToDelete.id, mo_ta: `Xóa sản phẩm ${productToDelete.ten_san_pham}`, created_at: new Date().toISOString() }) }).catch(() => {});
      setProductToDelete(null); setMessage('Đã xóa sản phẩm.');
    } catch (error) { setMessage(error.message || 'Lỗi kết nối JSON Server.'); }
    finally { setBusy(false); }
  };

  return <>
    <div className="border-b border-gray-100 bg-white p-4 sm:p-5"><div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(240px,1fr)_auto_auto]">
      <div className="relative"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm tên sản phẩm hoặc mã SKU..." className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400 focus:bg-white"/></div>
      <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-400"><option value="all">Tất cả danh mục</option>{categories.map((category) => <option key={category.id} value={String(category.id)}>{category.ten || category.ten_danh_muc || `Danh mục ${category.id}`}</option>)}</select>
      <div className="flex gap-2"><div className="relative flex-1"><Filter size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/><select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)} className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-red-400"><option value="all">Tất cả tồn kho</option><option value="low">Sắp hết (≤ 5)</option><option value="out">Hết hàng</option><option value="available">Còn hàng (&gt; 5)</option></select></div><button onClick={() => { setQuery(''); setCategoryFilter('all'); setStockFilter('all'); }} title="Xóa bộ lọc" className="rounded-xl border border-gray-200 p-2.5 text-gray-500 hover:bg-gray-50"><RefreshCw size={16}/></button></div>
    </div><p className="mt-3 text-xs text-gray-500">Hiển thị <strong>{filteredProducts.length}</strong> / {products.length} sản phẩm{message && <span role="status" className="ml-3 text-red-600">{message}</span>}</p></div>
    <div className="overflow-x-auto"><table className="w-full min-w-[850px] border-collapse text-left"><thead><tr className="border-b border-gray-100 bg-gray-50/70 text-xs font-bold uppercase text-gray-400"><th className="p-5">Sản phẩm</th><th className="p-5">Danh mục</th><th className="p-5">Giá bán</th><th className="p-5">Tồn kho</th><th className="p-5 text-center">Trạng thái</th><th className="p-5 text-center">Thao tác</th></tr></thead><tbody className="divide-y divide-gray-50 text-sm">
      {filteredProducts.map((item) => { const category = categories.find((cat) => String(cat.id) === String(item.id_danh_muc)); const quantity = Number(item.so_luong_ton_kho || 0); const image = item.hinh_chinh || ''; return <tr key={item.id} className="transition hover:bg-gray-50/70"><td className="p-5"><div className="flex items-center gap-3"><div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50">{image ? <img src={image.startsWith('http') || image.startsWith('/') ? image : '/images/no-image.jpg'} alt={item.ten_san_pham || 'Sản phẩm'} className="h-full w-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }}/>:<Package size={20} className="text-gray-400"/>}</div><div className="min-w-0"><p className="max-w-[300px] truncate font-bold text-gray-800">{item.ten_san_pham}</p><p className="mt-1 text-xs text-gray-500">SKU: {item.sku || '—'}</p></div></div></td><td className="p-5 text-gray-600">{category?.ten || category?.ten_danh_muc || 'Chưa phân loại'}</td><td className="p-5 font-bold text-red-600">{money(item.gia)}</td><td className="p-5"><span className={`font-semibold ${quantity <= 5 ? 'text-red-600' : 'text-gray-700'}`}>{quantity} cái</span>{quantity <= 5 && <p className="mt-1 text-[11px] text-red-500">{quantity <= 0 ? 'Hết hàng' : 'Sắp hết hàng'}</p>}</td><td className="p-5 text-center"><span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${item.trang_thai === 'hien' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{item.trang_thai === 'hien' ? 'Đang bán' : 'Đã ẩn'}</span></td><td className="p-5"><div className="flex items-center justify-center gap-2"><Link href={`/san-pham/${item.slug || item.id}`} className="rounded-lg bg-gray-50 p-2 text-gray-600 transition hover:bg-zinc-900 hover:text-white" title="Xem sản phẩm"><Eye size={16}/></Link><Link href={`/admin/san-pham/sua/${item.id}`} className="rounded-lg bg-gray-50 p-2 text-gray-600 transition hover:bg-amber-50 hover:text-amber-700" title="Sửa sản phẩm"><Edit size={16}/></Link><button onClick={() => setProductToDelete(item)} className="rounded-lg bg-gray-50 p-2 text-gray-600 transition hover:bg-red-50 hover:text-red-600" title="Xóa sản phẩm"><Trash2 size={16}/></button></div></td></tr>; })}
      {filteredProducts.length === 0 && <tr><td colSpan={6} className="p-12 text-center"><p className="font-semibold text-gray-700">Không tìm thấy sản phẩm</p><p className="mt-1 text-sm text-gray-500">Thử đổi từ khóa hoặc bộ lọc.</p></td></tr>}
    </tbody></table></div>
    {productToDelete && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"><div role="dialog" aria-modal="true" className="relative w-full max-w-sm rounded-3xl bg-white p-7 shadow-2xl"><button onClick={() => setProductToDelete(null)} className="absolute right-4 top-4 text-gray-400 hover:text-gray-700" aria-label="Đóng"><X size={20}/></button><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600"><AlertTriangle size={27}/></div><h3 className="text-center text-xl font-bold">Xóa sản phẩm?</h3><p className="mb-6 mt-2 text-center text-sm leading-6 text-gray-500">Bạn sắp xóa <strong>{productToDelete.ten_san_pham}</strong>. Hãy chắc chắn sản phẩm không cần giữ lại cho lịch sử đơn hàng.</p><div className="flex gap-3"><button disabled={busy} onClick={() => setProductToDelete(null)} className="flex-1 rounded-xl bg-gray-100 py-3 font-bold text-gray-700">Hủy</button><button disabled={busy} onClick={handleDelete} className="flex-1 rounded-xl bg-red-600 py-3 font-bold text-white hover:bg-red-700 disabled:opacity-50">{busy ? 'Đang xóa...' : 'Xóa sản phẩm'}</button></div></div></div>}
  </>;
}
