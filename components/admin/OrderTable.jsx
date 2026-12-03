'use client';

import { useMemo, useState } from 'react';
import { Eye, Trash2, AlertTriangle, X, Search, Filter, RefreshCw } from 'lucide-react';
import Link from 'next/link';

const money = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(Number(value) || 0);
const statusLabels = { pending: 'Chờ xác nhận', processing: 'Đang xử lý', shipping: 'Đang giao', delivered: 'Hoàn thành', completed: 'Hoàn thành', cancelled: 'Đã hủy' };
const statusColors = { delivered: 'bg-green-100 text-green-700 border-green-200', completed: 'bg-green-100 text-green-700 border-green-200', pending: 'bg-amber-100 text-amber-700 border-amber-200', processing: 'bg-amber-100 text-amber-700 border-amber-200', shipping: 'bg-blue-100 text-blue-700 border-blue-200', cancelled: 'bg-red-100 text-red-700 border-red-200' };

export default function OrderTable({ initialOrders = [], users = [] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const filteredOrders = useMemo(() => orders.filter((order) => {
    const user = users.find((item) => String(item.id) === String(order.id_user));
    const haystack = [order.ma_don_hang, order.ten_nguoi_nhan, order.dien_thoai_nguoi_nhan, user?.ho_ten, user?.email].join(' ').toLowerCase();
    return haystack.includes(query.trim().toLowerCase()) && (statusFilter === 'all' || order.trang_thai === statusFilter);
  }), [orders, users, query, statusFilter]);

  const handleDelete = async () => {
    if (!orderToDelete) return;
    setBusy(true); setMessage('');
    try {
      const response = await fetch(`http://localhost:4000/don_hang/${orderToDelete.id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Không thể xóa đơn hàng.');
      setOrders((current) => current.filter((item) => String(item.id) !== String(orderToDelete.id)));
      setOrderToDelete(null);
      setMessage('Đã xóa đơn hàng.');
    } catch (error) { setMessage(error.message || 'Lỗi kết nối JSON Server.'); }
    finally { setBusy(false); }
  };

  return <>
    <div className="border-b border-gray-100 bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-md"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm mã đơn, người nhận, email, số điện thoại..." className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-red-400 focus:bg-white"/></div>
        <div className="flex items-center gap-2"><Filter size={16} className="text-gray-400"/><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-400"><option value="all">Tất cả trạng thái</option><option value="pending">Chờ xác nhận</option><option value="processing">Đang xử lý</option><option value="shipping">Đang giao</option><option value="delivered">Hoàn thành</option><option value="cancelled">Đã hủy</option></select><button onClick={() => { setQuery(''); setStatusFilter('all'); }} className="rounded-xl border border-gray-200 p-2.5 text-gray-500 hover:bg-gray-50" title="Xóa bộ lọc"><RefreshCw size={16}/></button></div>
      </div>
      <div className="mt-3 text-xs text-gray-500">Hiển thị <strong>{filteredOrders.length}</strong> / {orders.length} đơn hàng{message && <span role="status" className="ml-3 text-red-600">{message}</span>}</div>
    </div>
    <div className="overflow-x-auto"><table className="w-full min-w-[850px] border-collapse text-left"><thead><tr className="border-b border-gray-100 bg-gray-50/70 text-xs font-bold uppercase text-gray-400"><th className="p-5">Mã đơn</th><th className="p-5">Khách hàng</th><th className="p-5">Ngày đặt</th><th className="p-5">Tổng tiền</th><th className="p-5 text-center">Trạng thái</th><th className="p-5 text-center">Thao tác</th></tr></thead><tbody className="divide-y divide-gray-50 text-sm">
      {filteredOrders.map((order) => { const user = users.find((item) => String(item.id) === String(order.id_user)); const status = String(order.trang_thai || '').toLowerCase(); const date = new Date(order.thoi_diem_dat_hang || order.created_at); return <tr key={order.id} className="transition hover:bg-gray-50/80"><td className="p-5 font-bold text-gray-900">{order.ma_don_hang || `#${order.id}`}</td><td className="p-5"><p className="font-semibold text-gray-800">{order.ten_nguoi_nhan || user?.ho_ten || 'Khách vãng lai'}</p><p className="mt-1 text-xs text-gray-500">{order.dien_thoai_nguoi_nhan || user?.email || ''}</p></td><td className="p-5 text-gray-500">{Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('vi-VN')}</td><td className="p-5 font-bold text-red-600">{money(order.tong_tien_cuoi_cung ?? order.so_tien_thanh_toan)}</td><td className="p-5 text-center"><span className={`inline-flex rounded-lg border px-3 py-1.5 text-xs font-bold ${statusColors[status] || 'border-gray-200 bg-gray-100 text-gray-700'}`}>{statusLabels[status] || status || 'Chưa cập nhật'}</span></td><td className="p-5"><div className="flex items-center justify-center gap-2"><Link href={`/admin/don-hang/${order.id}`} className="rounded-lg bg-gray-50 p-2 text-gray-600 transition hover:bg-zinc-900 hover:text-white" title="Xem và cập nhật"><Eye size={16}/></Link><button onClick={() => setOrderToDelete(order)} className="rounded-lg bg-gray-50 p-2 text-gray-600 transition hover:bg-red-50 hover:text-red-600" title="Xóa đơn hàng"><Trash2 size={16}/></button></div></td></tr>; })}
      {filteredOrders.length === 0 && <tr><td colSpan={6} className="p-12 text-center"><p className="font-semibold text-gray-700">Không tìm thấy đơn hàng</p><p className="mt-1 text-sm text-gray-500">Thử đổi từ khóa hoặc trạng thái lọc.</p></td></tr>}
    </tbody></table></div>
    {orderToDelete && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"><div role="dialog" aria-modal="true" className="relative w-full max-w-sm rounded-3xl bg-white p-7 shadow-2xl"><button onClick={() => setOrderToDelete(null)} className="absolute right-4 top-4 text-gray-400 hover:text-gray-700" aria-label="Đóng"><X size={20}/></button><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600"><AlertTriangle size={27}/></div><h3 className="text-center text-xl font-bold">Xóa đơn hàng?</h3><p className="mb-6 mt-2 text-center text-sm leading-6 text-gray-500">Bạn sắp xóa đơn <strong>{orderToDelete.ma_don_hang || `#${orderToDelete.id}`}</strong>. Thao tác này không thể hoàn tác.</p><div className="flex gap-3"><button disabled={busy} onClick={() => setOrderToDelete(null)} className="flex-1 rounded-xl bg-gray-100 py-3 font-bold text-gray-700 disabled:opacity-50">Giữ lại</button><button disabled={busy} onClick={handleDelete} className="flex-1 rounded-xl bg-red-600 py-3 font-bold text-white hover:bg-red-700 disabled:opacity-50">{busy ? 'Đang xóa...' : 'Xóa đơn'}</button></div></div></div>}
  </>;
}
