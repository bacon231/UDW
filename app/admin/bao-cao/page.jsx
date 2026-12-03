'use client';

import { useEffect, useMemo, useState } from 'react';
import { BarChart3, Download, RefreshCw, DollarSign, ShoppingBag, CheckCircle2, XCircle, Package, AlertTriangle } from 'lucide-react';

const API = 'http://localhost:4000';
const money = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(Number(value) || 0);
const dayKey = (value) => { if (!value) return ''; const d = new Date(value); return Number.isNaN(d.getTime()) ? String(value).slice(0, 10) : `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const isCancelled = (order) => String(order.trang_thai || '').toLowerCase() === 'cancelled';
const isCompleted = (order) => ['delivered','completed'].includes(String(order.trang_thai || '').toLowerCase());

export default function AdminReportsPage() {
  const [orders, setOrders] = useState([]);
  const [details, setDetails] = useState([]);
  const [products, setProducts] = useState([]);
  const [period, setPeriod] = useState('30');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true); setError('');
    try {
      const keys = ['don_hang', 'chi_tiet_don_hang', 'san_pham'];
      const values = await Promise.all(keys.map(async (key) => { const response = await fetch(`${API}/${key}`, { cache: 'no-store' }); if (!response.ok) throw new Error('API error'); return response.json(); }));
      setOrders(values[0]); setDetails(values[1]); setProducts(values[2]);
    } catch { setError('Không thể tải báo cáo. Hãy kiểm tra JSON Server tại cổng 4000.'); }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, []);

  const report = useMemo(() => {
    const now = new Date(); now.setHours(23,59,59,999);
    const start = new Date(); start.setHours(0,0,0,0);
    if (period === 'all') start.setFullYear(2000,0,1); else start.setDate(start.getDate() - (Number(period)-1));
    const scoped = orders.filter((order) => { const key = dayKey(order.thoi_diem_dat_hang || order.created_at); if (!key) return false; const date = new Date(key); return date >= start && date <= now; });
    const completed = scoped.filter(isCompleted);
    const cancelled = scoped.filter(isCancelled);
    const revenue = completed.reduce((sum, order) => sum + Number(order.tong_tien_cuoi_cung || 0), 0);
    const revenueByDay = {};
    completed.forEach((order) => { const key = dayKey(order.thoi_diem_dat_hang || order.created_at); revenueByDay[key] = (revenueByDay[key] || 0) + Number(order.tong_tien_cuoi_cung || 0); });
    const recentDays = Object.entries(revenueByDay).sort(([a],[b])=>a.localeCompare(b)).slice(-10);
    const units = {};
    details.forEach((detail) => { const order = orders.find((item) => String(item.id) === String(detail.id_don_hang)); if (!order || !isCompleted(order)) return; const productId = String(detail.id_san_pham); units[productId] = (units[productId] || 0) + Number(detail.so_luong || 0); });
    const topProducts = Object.entries(units).map(([id, quantity]) => ({ product: products.find((item) => String(item.id) === id), quantity })).filter((item) => item.product).sort((a,b)=>b.quantity-a.quantity).slice(0,5);
    return { scoped, completed, cancelled, revenue, revenueByDay, recentDays, topProducts, completionRate: scoped.length ? Math.round(completed.length / scoped.length * 100) : 0 };
  }, [orders, details, products, period]);

  function exportCsv() {
    const rows = [['Ma don','Ngay dat','Khach hang','So dien thoai','Trang thai','Thanh tien'], ...report.scoped.map((order) => [order.ma_don_hang || order.id, dayKey(order.thoi_diem_dat_hang || order.created_at), order.ten_nguoi_nhan || '', order.dien_thoai_nguoi_nhan || '', order.trang_thai || '', Number(order.tong_tien_cuoi_cung || 0)])];
    const csv = '\uFEFF' + rows.map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"','""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' })); const anchor = document.createElement('a'); anchor.href = url; anchor.download = `musicstore-bao-cao-${period === 'all' ? 'tat-ca' : `${period}-ngay`}.csv`; anchor.click(); URL.revokeObjectURL(url);
  }

  const maxRevenue = Math.max(1, ...report.recentDays.map(([,value])=>value));
  const cards = [{label:'Doanh thu hoàn thành',value:money(report.revenue),icon:DollarSign,color:'text-emerald-600 bg-emerald-50'},{label:'Tổng đơn trong kỳ',value:report.scoped.length,icon:ShoppingBag,color:'text-blue-600 bg-blue-50'},{label:'Đơn hoàn thành',value:report.completed.length,icon:CheckCircle2,color:'text-violet-600 bg-violet-50'},{label:'Đơn đã hủy',value:report.cancelled.length,icon:XCircle,color:'text-red-600 bg-red-50'}];

  return <div className="mx-auto max-w-[1500px] space-y-6"><div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div className="flex items-start gap-4"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600"><BarChart3 size={24}/></div><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-red-600">Tổng quan</p><h1 className="mt-1 text-2xl font-extrabold text-gray-900 sm:text-3xl">Báo cáo & thống kê</h1><p className="mt-2 text-sm text-gray-500">Doanh thu tính từ đơn hàng đã hoàn thành, không cộng đơn đang xử lý hoặc đã hủy.</p></div></div><div className="flex flex-wrap gap-2"><select value={period} onChange={(e)=>setPeriod(e.target.value)} className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-400"><option value="7">7 ngày gần đây</option><option value="30">30 ngày gần đây</option><option value="90">90 ngày gần đây</option><option value="all">Toàn bộ dữ liệu</option></select><button onClick={load} className="rounded-xl border border-gray-200 bg-white p-2.5 text-gray-600 hover:border-red-200 hover:text-red-600" title="Làm mới"><RefreshCw size={17} className={loading?'animate-spin':''}/></button><button onClick={exportCsv} disabled={report.scoped.length===0} className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-40"><Download size={16}/> Xuất CSV</button></div></div>
    {error&&<div role="alert" className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"><AlertTriangle size={18}/>{error}</div>}
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({label,value,icon:Icon,color})=><div key={label} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"><div className="flex items-center justify-between gap-3"><p className="text-sm font-medium text-gray-500">{label}</p><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}><Icon size={19}/></span></div><p className="mt-4 break-words text-2xl font-extrabold text-gray-900">{loading?'...':value}</p></div>)}</section>
    <section className="grid grid-cols-1 gap-6 xl:grid-cols-5"><div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6 xl:col-span-3"><div className="mb-6"><h2 className="text-lg font-bold text-gray-900">Doanh thu theo ngày</h2><p className="mt-1 text-sm text-gray-500">Tối đa 10 ngày có doanh thu gần nhất trong khoảng đã chọn.</p></div>{report.recentDays.length===0?<div className="flex min-h-48 items-center justify-center rounded-xl bg-gray-50 text-sm text-gray-500">Chưa có đơn hoàn thành trong khoảng thời gian này.</div>:<div className="space-y-4">{report.recentDays.map(([day,value])=><div key={day}><div className="mb-1.5 flex items-center justify-between gap-3 text-xs"><span className="font-medium text-gray-600">{new Date(day).toLocaleDateString('vi-VN')}</span><strong className="text-gray-900">{money(value)}</strong></div><div className="h-3 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-red-500 transition-all" style={{width:`${Math.max(2,value/maxRevenue*100)}%`}}/></div></div>)}</div>}<p className="mt-5 text-xs text-gray-400">Biểu đồ dạng thanh tương đối, không thay thế sổ kế toán.</p></div>
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2"><div className="mb-5"><h2 className="text-lg font-bold text-gray-900">Tình trạng đơn hàng</h2><p className="mt-1 text-sm text-gray-500">Trong khoảng thời gian đã chọn.</p></div><div className="mb-5 rounded-xl bg-gray-50 p-4"><div className="flex items-end justify-between"><span className="text-sm text-gray-500">Tỷ lệ hoàn thành</span><strong className="text-2xl text-gray-900">{report.completionRate}%</strong></div><div className="mt-3 h-2.5 overflow-hidden rounded-full bg-gray-200"><div className="h-full rounded-full bg-emerald-500" style={{width:`${report.completionRate}%`}}/></div></div><div className="space-y-4">{[{label:'Hoàn thành',count:report.completed.length,color:'bg-emerald-500'},{label:'Đã hủy',count:report.cancelled.length,color:'bg-red-500'},{label:'Đang xử lý / giao',count:report.scoped.length-report.completed.length-report.cancelled.length,color:'bg-amber-500'}].map((item)=><div key={item.label} className="flex items-center justify-between gap-3"><div className="flex items-center gap-2 text-sm text-gray-600"><span className={`h-2.5 w-2.5 rounded-full ${item.color}`}/>{item.label}</div><strong className="text-gray-900">{item.count}</strong></div>)}</div></div></section>
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6"><div className="mb-5 flex items-start gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><Package size={20}/></span><div><h2 className="text-lg font-bold text-gray-900">Sản phẩm bán chạy</h2><p className="mt-1 text-sm text-gray-500">Tính từ chi tiết đơn hàng thuộc các đơn đã hoàn thành.</p></div></div>{report.topProducts.length===0?<p className="rounded-xl bg-gray-50 p-5 text-sm text-gray-500">Chưa có dữ liệu chi tiết đơn hàng đã hoàn thành để xếp hạng sản phẩm.</p>:<div className="overflow-x-auto"><table className="w-full min-w-[500px] text-left text-sm"><thead className="border-b border-gray-100 text-xs uppercase text-gray-400"><tr><th className="pb-3 pr-4">#</th><th className="pb-3 pr-4">Sản phẩm</th><th className="pb-3 pr-4">SKU</th><th className="pb-3 text-right">Số lượng bán</th></tr></thead><tbody className="divide-y divide-gray-50">{report.topProducts.map(({product,quantity},index)=><tr key={product.id}><td className="py-4 pr-4 font-bold text-gray-400">{index+1}</td><td className="py-4 pr-4 font-semibold text-gray-800">{product.ten_san_pham}</td><td className="py-4 pr-4 text-gray-500">{product.sku||'—'}</td><td className="py-4 text-right font-bold text-red-600">{quantity}</td></tr>)}</tbody></table></div>}</section>
  </div>;
}
