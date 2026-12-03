'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, Eye, Mail, Phone, Lock, Unlock, Users, RefreshCw, X, ShoppingBag, MapPin, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

const API = 'http://localhost:4000';
const money = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(Number(value) || 0);
const dateText = (value) => { if (!value) return '—'; const date = new Date(value); return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString('vi-VN'); };
const isActive = (user) => !['locked', 'blocked', 'inactive', 'banned', 'đã khóa', 'bị khóa'].includes(String(user.trang_thai || '').toLowerCase());

export default function AdminCustomersPage() {
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState('');

  async function loadData() {
    setLoading(true); setError('');
    try {
      const [userRes, orderRes] = await Promise.all([fetch(`${API}/users`, { cache: 'no-store' }), fetch(`${API}/don_hang`, { cache: 'no-store' })]);
      if (!userRes.ok || !orderRes.ok) throw new Error('Không thể tải dữ liệu khách hàng.');
      const [userData, orderData] = await Promise.all([userRes.json(), orderRes.json()]);
      setUsers(userData.filter((user) => Number(user.vai_tro) !== 1)); setOrders(orderData);
    } catch { setError('Không kết nối được JSON Server. Hãy kiểm tra máy chủ API tại cổng 4000.'); }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { loadData(); }, []);

  const customers = useMemo(() => users.map((user) => {
    const userOrders = orders.filter((order) => String(order.id_user) === String(user.id));
    const completedOrders = userOrders.filter((order) => ['delivered', 'completed'].includes(String(order.trang_thai).toLowerCase()));
    return { ...user, orders: userOrders, orderCount: userOrders.length, spent: completedOrders.reduce((sum, order) => sum + Number(order.tong_tien_cuoi_cung || 0), 0) };
  }).filter((user) => {
    const haystack = [user.ho_ten, user.email, user.dien_thoai, user.id].join(' ').toLowerCase();
    return haystack.includes(query.trim().toLowerCase()) && (statusFilter === 'all' || (statusFilter === 'active' ? isActive(user) : !isActive(user)));
  }), [users, orders, query, statusFilter]);

  async function toggleStatus(user) {
    const active = isActive(user);
    const nextStatus = active ? 'locked' : 'active';
    const confirmText = active ? `Khóa tài khoản ${user.ho_ten || user.email}?` : `Mở khóa tài khoản ${user.ho_ten || user.email}?`;
    if (!window.confirm(confirmText)) return;
    setBusyId(user.id); setMessage('');
    try {
      const response = await fetch(`${API}/users/${user.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trang_thai: nextStatus, updated_at: new Date().toISOString() }) });
      if (!response.ok) throw new Error('Không cập nhật được trạng thái tài khoản.');
      setUsers((current) => current.map((item) => String(item.id) === String(user.id) ? { ...item, trang_thai: nextStatus } : item));
      await fetch(`${API}/nhat_ky_hoat_dong`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hanh_dong: active ? 'Khóa tài khoản' : 'Mở khóa tài khoản', doi_tuong: 'Khách hàng', doi_tuong_id: user.id, mo_ta: `${active ? 'Khóa' : 'Mở khóa'} tài khoản ${user.email}`, created_at: new Date().toISOString() }) }).catch(() => {});
      setMessage(`Đã ${active ? 'khóa' : 'mở khóa'} tài khoản ${user.ho_ten || user.email}.`);
    } catch (e) { setMessage(e.message || 'Lỗi kết nối JSON Server.'); }
    finally { setBusyId(null); }
  }

  const selectedOrders = selected ? orders.filter((order) => String(order.id_user) === String(selected.id)) : [];

  return <div className="mx-auto max-w-[1500px]">
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div className="flex items-start gap-4"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600"><Users size={24}/></div><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-red-600">Bán hàng</p><h1 className="mt-1 text-2xl font-extrabold text-gray-900 sm:text-3xl">Quản lý khách hàng</h1><p className="mt-2 text-sm text-gray-500">Dữ liệu lấy từ tài khoản và lịch sử đơn hàng thực tế.</p></div></div><button onClick={loadData} className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:border-red-200 hover:text-red-600"><RefreshCw size={16} className={loading ? 'animate-spin' : ''}/> Làm mới</button></div>
    {error && <div role="alert" className="mb-5 flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"><AlertTriangle size={18}/>{error}</div>}
    {message && <div role="status" className="mb-5 rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800">{message}</div>}
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">{[{label:'Tổng khách hàng',value:users.length,color:'text-gray-900'},{label:'Tài khoản hoạt động',value:users.filter(isActive).length,color:'text-emerald-600'},{label:'Tài khoản bị khóa',value:users.filter((user)=>!isActive(user)).length,color:'text-red-600'}].map((card)=><div key={card.label} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"><p className="text-sm text-gray-500">{card.label}</p><p className={`mt-2 text-2xl font-extrabold ${card.color}`}>{loading ? '...' : card.value}</p></div>)}</div>
    <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm"><div className="border-b border-gray-100 p-4 sm:p-5"><div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"><div className="relative w-full md:max-w-md"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"/><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Tìm tên, email hoặc số điện thoại..." className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400 focus:bg-white"/></div><select value={statusFilter} onChange={(e)=>setStatusFilter(e.target.value)} className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-400"><option value="all">Tất cả trạng thái</option><option value="active">Đang hoạt động</option><option value="locked">Đã khóa</option></select></div><p className="mt-3 text-xs text-gray-500">Hiển thị <strong>{customers.length}</strong> / {users.length} khách hàng</p></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[900px] border-collapse text-left"><thead><tr className="border-b border-gray-100 bg-gray-50/70 text-xs font-bold uppercase text-gray-400"><th className="p-5">Khách hàng</th><th className="p-5">Liên hệ</th><th className="p-5 text-center">Số đơn</th><th className="p-5 text-right">Chi tiêu hoàn thành</th><th className="p-5 text-center">Trạng thái</th><th className="p-5 text-center">Thao tác</th></tr></thead><tbody className="divide-y divide-gray-50 text-sm">{customers.map((customer)=>{const active=isActive(customer);return <tr key={customer.id} className="transition hover:bg-gray-50/80"><td className="p-5"><div className="flex items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-900 font-bold text-white">{(customer.ho_ten || customer.email || '?').charAt(0).toUpperCase()}</div><div><p className="font-bold text-gray-900">{customer.ho_ten || 'Chưa cập nhật tên'}</p><p className="mt-1 text-xs text-gray-500">ID: {customer.id}</p></div></div></td><td className="p-5"><p className="flex items-center gap-2 text-gray-700"><Mail size={14} className="text-gray-400"/>{customer.email || '—'}</p><p className="mt-1.5 flex items-center gap-2 text-gray-600"><Phone size={14} className="text-gray-400"/>{customer.dien_thoai || '—'}</p></td><td className="p-5 text-center font-bold text-gray-800">{customer.orderCount}</td><td className="p-5 text-right font-bold text-red-600">{money(customer.spent)}</td><td className="p-5 text-center"><span className={`inline-flex rounded-lg border px-3 py-1.5 text-xs font-bold ${active?'border-emerald-200 bg-emerald-50 text-emerald-700':'border-red-200 bg-red-50 text-red-700'}`}>{active?'Hoạt động':'Đã khóa'}</span></td><td className="p-5"><div className="flex items-center justify-center gap-2"><button onClick={()=>setSelected(customer)} className="rounded-lg bg-gray-50 p-2 text-gray-600 hover:bg-zinc-900 hover:text-white" title="Xem lịch sử mua hàng"><Eye size={16}/></button><button disabled={busyId===customer.id} onClick={()=>toggleStatus(customer)} className={`rounded-lg bg-gray-50 p-2 ${active?'text-gray-600 hover:bg-red-50 hover:text-red-600':'text-emerald-600 hover:bg-emerald-50'} disabled:opacity-50`} title={active?'Khóa tài khoản':'Mở khóa tài khoản'}>{active?<Lock size={16}/>:<Unlock size={16}/>}</button></div></td></tr>;})}{!loading&&customers.length===0&&<tr><td colSpan={6} className="p-12 text-center text-gray-500">Không tìm thấy khách hàng phù hợp.</td></tr>}</tbody></table></div>
    </div>
    {selected && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"><div role="dialog" aria-modal="true" className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"><div className="sticky top-0 flex items-start justify-between border-b border-gray-100 bg-white p-5 sm:p-6"><div><p className="text-xs font-bold uppercase tracking-wider text-red-600">Hồ sơ khách hàng</p><h2 className="mt-1 text-xl font-extrabold text-gray-900">{selected.ho_ten || selected.email}</h2><p className="mt-1 text-sm text-gray-500">Tham gia: {dateText(selected.created_at)}</p></div><button onClick={()=>setSelected(null)} className="rounded-xl p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-800" aria-label="Đóng"><X size={20}/></button></div><div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6"><div className="rounded-xl bg-gray-50 p-4"><p className="text-xs text-gray-500">Email</p><p className="mt-1 break-all font-semibold text-gray-800">{selected.email || '—'}</p></div><div className="rounded-xl bg-gray-50 p-4"><p className="text-xs text-gray-500">Điện thoại</p><p className="mt-1 font-semibold text-gray-800">{selected.dien_thoai || '—'}</p></div><div className="rounded-xl bg-gray-50 p-4 sm:col-span-2"><p className="flex items-center gap-2 text-xs text-gray-500"><MapPin size={13}/>Địa chỉ</p><p className="mt-1 font-semibold text-gray-800">{selected.dia_chi || 'Chưa cập nhật'}</p></div></div><div className="px-5 pb-6 sm:px-6"><h3 className="mb-3 flex items-center gap-2 font-bold text-gray-900"><ShoppingBag size={17}/> Lịch sử đơn hàng ({selectedOrders.length})</h3>{selectedOrders.length===0?<p className="rounded-xl bg-gray-50 p-5 text-sm text-gray-500">Khách hàng chưa có đơn hàng.</p>:<div className="overflow-x-auto rounded-xl border border-gray-100"><table className="w-full min-w-[450px] text-left text-sm"><thead className="bg-gray-50 text-xs text-gray-500"><tr><th className="p-3">Mã đơn</th><th className="p-3">Ngày đặt</th><th className="p-3">Trạng thái</th><th className="p-3 text-right">Tổng tiền</th></tr></thead><tbody className="divide-y divide-gray-100">{selectedOrders.map((order)=><tr key={order.id}><td className="p-3 font-semibold"><Link className="text-red-600 hover:underline" href={`/admin/don-hang/${order.id}`} onClick={()=>setSelected(null)}>{order.ma_don_hang||`#${order.id}`}</Link></td><td className="p-3 text-gray-500">{dateText(order.thoi_diem_dat_hang)}</td><td className="p-3">{({pending:'Chờ xử lý',processing:'Đang xử lý',shipping:'Đang giao',delivered:'Hoàn thành',cancelled:'Đã hủy'})[order.trang_thai]||order.trang_thai}</td><td className="p-3 text-right font-semibold">{money(order.tong_tien_cuoi_cung)}</td></tr>)}</tbody></table></div>}</div></div></div>}
  </div>;
}
