'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { DollarSign, ShoppingBag, Users, Package, TrendingUp, ArrowUpRight, Clock3, AlertTriangle, FileText, RefreshCw } from 'lucide-react';

const API = 'http://localhost:4000';
const money = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(Number(value) || 0);
const dateText = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString('vi-VN');
};
const statusText = (status) => ({ pending: 'Chờ xử lý', processing: 'Đang xử lý', shipping: 'Đang giao', completed: 'Hoàn thành', delivered: 'Đã giao', cancelled: 'Đã hủy', paid: 'Đã thanh toán', unpaid: 'Chưa thanh toán' }[String(status || '').toLowerCase()] || status || 'Chưa cập nhật');

export default function AdminDashboard() {
  const [data, setData] = useState({ don_hang: [], san_pham: [], users: [], bai_viet: [], chi_tiet_don_hang: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadDashboard() {
    setLoading(true);
    setError('');
    try {
      const keys = ['don_hang', 'san_pham', 'users', 'bai_viet', 'chi_tiet_don_hang'];
      const results = await Promise.all(keys.map(async (key) => {
        const response = await fetch(`${API}/${key}`, { cache: 'no-store' });
        if (!response.ok) throw new Error(`Không tải được dữ liệu ${key}`);
        return [key, await response.json()];
      }));
      setData(Object.fromEntries(results));
    } catch (e) {
      setError('Không thể tải dữ liệu từ JSON Server. Hãy kiểm tra máy chủ API tại cổng 4000.');
    } finally {
      setLoading(false);
    }
  }

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { loadDashboard(); }, []);

  const stats = useMemo(() => {
    const orders = data.don_hang || [];
    const products = data.san_pham || [];
    const customers = (data.users || []).filter((user) => Number(user.vai_tro) !== 1);
    const validOrders = orders.filter((order) => ['delivered', 'completed', 'hoàn thành', 'đã giao'].includes(String(order.trang_thai || '').toLowerCase()));
    const revenue = validOrders.reduce((sum, order) => sum + Number(order.tong_tien_cuoi_cung ?? order.so_tien_thanh_toan ?? order.tong_tien ?? 0), 0);
    const lowStock = products.filter((product) => Number(product.so_luong_ton_kho ?? 0) <= 5);
    return { orders, products, customers, revenue, lowStock, pending: orders.filter((order) => ['pending', 'processing', 'cho_xu_ly', 'đang xử lý'].includes(String(order.trang_thai || '').toLowerCase())).length, articles: data.bai_viet?.length || 0 };
  }, [data]);

  const recentOrders = [...stats.orders].sort((a, b) => new Date(b.thoi_diem_dat_hang || b.created_at || 0) - new Date(a.thoi_diem_dat_hang || a.created_at || 0)).slice(0, 5);
  const stockMax = Math.max(1, ...stats.products.map((p) => Number(p.so_luong_ton_kho || 0)));
  const stockTotal = stats.products.reduce((sum, p) => sum + Number(p.so_luong_ton_kho || 0), 0);

  const cards = [
    { title: 'Tổng doanh thu đơn hàng', value: money(stats.revenue), detail: 'Từ các đơn đã hoàn thành', icon: DollarSign, color: 'bg-rose-50 text-rose-600' },
    { title: 'Tổng đơn hàng', value: stats.orders.length.toLocaleString('vi-VN'), detail: `${stats.pending} đơn cần xử lý`, icon: ShoppingBag, color: 'bg-blue-50 text-blue-600' },
    { title: 'Khách hàng', value: stats.customers.length.toLocaleString('vi-VN'), detail: 'Tài khoản không phải quản trị', icon: Users, color: 'bg-amber-50 text-amber-600' },
    { title: 'Sản phẩm', value: stats.products.length.toLocaleString('vi-VN'), detail: `${stats.lowStock.length} sản phẩm tồn kho thấp`, icon: Package, color: 'bg-violet-50 text-violet-600' },
  ];

  return (
    <div className="mx-auto max-w-[1500px] space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-red-600">MUSICSTORE / ADMIN</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">Tổng quan hệ thống</h1>
          <p className="mt-2 text-sm text-gray-500">Theo dõi tình hình cửa hàng từ dữ liệu hiện có.</p>
        </div>
        <button onClick={loadDashboard} className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-red-200 hover:text-red-600">
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Làm mới dữ liệu
        </button>
      </div>

      {error && <div role="alert" className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"><AlertTriangle size={19} className="mt-0.5 shrink-0"/><div><p className="font-bold">Chưa kết nối được dữ liệu</p><p className="mt-1">{error}</p></div></div>}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ title, value, detail, icon: Icon, color }) => (
          <div key={title} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6">
            <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-gray-500">{title}</p><p className="mt-3 break-words text-2xl font-extrabold tracking-tight text-gray-900">{loading ? '...' : value}</p></div><div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${color}`}><Icon size={22}/></div></div>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-gray-500"><TrendingUp size={14} className="text-emerald-600"/>{detail}</p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
          <div className="mb-6 flex items-start justify-between gap-3"><div><h2 className="text-lg font-bold text-gray-900">Đơn hàng gần đây</h2><p className="mt-1 text-sm text-gray-500">Các đơn mới nhất được ghi nhận trong hệ thống.</p></div><Link href="/admin/don-hang" className="shrink-0 text-sm font-bold text-red-600 hover:text-red-700">Xem tất cả <ArrowUpRight className="ml-1 inline" size={15}/></Link></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left"><thead><tr className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-400"><th className="pb-3 pr-4 font-semibold">Mã đơn</th><th className="pb-3 pr-4 font-semibold">Người nhận</th><th className="pb-3 pr-4 font-semibold">Ngày đặt</th><th className="pb-3 pr-4 font-semibold">Tổng tiền</th><th className="pb-3 font-semibold">Trạng thái</th></tr></thead><tbody className="divide-y divide-gray-50 text-sm">
            {!loading && recentOrders.length === 0 && <tr><td colSpan="5" className="py-10 text-center text-gray-500">Chưa có đơn hàng trong dữ liệu.</td></tr>}
            {recentOrders.map((order) => { const status = String(order.trang_thai || '').toLowerCase(); const completed = ['completed', 'delivered', 'hoàn thành', 'đã giao'].includes(status); const cancelled = ['cancelled', 'đã hủy', 'huy'].includes(status); return <tr key={order.id} className="hover:bg-gray-50/80"><td className="py-4 pr-4 font-bold text-gray-800">{order.ma_don_hang || `#${order.id}`}</td><td className="py-4 pr-4 text-gray-700">{order.ten_nguoi_nhan || order.ho_ten || 'Khách hàng'}</td><td className="py-4 pr-4 text-gray-500">{dateText(order.thoi_diem_dat_hang || order.created_at)}</td><td className="py-4 pr-4 font-bold text-gray-900">{money(order.tong_tien_cuoi_cung ?? order.so_tien_thanh_toan ?? order.tong_tien)}</td><td className="py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${completed ? 'bg-emerald-50 text-emerald-700' : cancelled ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>{statusText(order.trang_thai)}</span></td></tr>; })}
          </tbody></table></div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6"><div className="mb-5 flex items-start justify-between"><div><h2 className="text-lg font-bold text-gray-900">Tình trạng kho</h2><p className="mt-1 text-sm text-gray-500">Số lượng tồn theo dữ liệu sản phẩm.</p></div><Package className="text-gray-400" size={20}/></div><div className="mb-4 flex items-end justify-between"><span className="text-sm text-gray-500">Tổng số lượng tồn</span><strong className="text-2xl text-gray-900">{loading ? '...' : stockTotal.toLocaleString('vi-VN')}</strong></div><div className="space-y-4">{stats.products.slice(0, 4).map((product) => { const quantity = Number(product.so_luong_ton_kho || 0); return <div key={product.id}><div className="mb-1.5 flex justify-between gap-3 text-xs"><span className="truncate font-medium text-gray-700">{product.ten_san_pham}</span><span className={quantity <= 5 ? 'font-bold text-red-600' : 'text-gray-500'}>{quantity} sp</span></div><div className="h-2 overflow-hidden rounded-full bg-gray-100"><div className={`h-full rounded-full ${quantity <= 5 ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${Math.max(2, quantity / stockMax * 100)}%` }}/></div></div>; })}</div><Link href="/admin/san-pham" className="mt-5 block text-sm font-bold text-red-600 hover:text-red-700">Quản lý kho <ArrowUpRight size={15} className="ml-1 inline"/></Link></div>
          <div className="rounded-2xl bg-zinc-900 p-5 text-white shadow-sm sm:p-6"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10"><Clock3 size={20}/></div><div><p className="text-sm font-semibold">Việc cần chú ý</p><p className="text-xs text-zinc-400">Tổng hợp từ dữ liệu hiện tại</p></div></div><div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-xl bg-white/5 p-3"><p className="text-2xl font-extrabold">{loading ? '...' : stats.pending}</p><p className="mt-1 text-xs text-zinc-400">Đơn cần xử lý</p></div><div className="rounded-xl bg-white/5 p-3"><p className="text-2xl font-extrabold">{loading ? '...' : stats.lowStock.length}</p><p className="mt-1 text-xs text-zinc-400">Sản phẩm tồn thấp</p></div><div className="rounded-xl bg-white/5 p-3"><p className="text-2xl font-extrabold">{loading ? '...' : stats.articles}</p><p className="mt-1 text-xs text-zinc-400">Bài viết</p></div><div className="rounded-xl bg-white/5 p-3"><p className="text-2xl font-extrabold">{loading ? '...' : stats.products.filter(p => Number(p.noi_bat) === 1).length}</p><p className="mt-1 text-xs text-zinc-400">Sản phẩm nổi bật</p></div></div><Link href="/admin/don-hang" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-white hover:text-red-300">Xem đơn hàng <ArrowUpRight size={15}/></Link></div>
        </div>
      </section>
      <p className="flex items-center gap-2 text-xs text-gray-400"><FileText size={14}/> Thống kê được tổng hợp từ JSON Server của dự án; doanh thu chỉ tính trên các đơn hàng đã hoàn thành.</p>
    </div>
  );
}
