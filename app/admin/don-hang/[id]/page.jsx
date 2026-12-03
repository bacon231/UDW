'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Save, MapPin, User, Package, CreditCard, AlertTriangle, Clock3 } from 'lucide-react';
import { useState, useEffect } from 'react';

const API = 'http://localhost:4000';
const money = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(Number(value) || 0);
const statusNames = { pending: 'Chờ xác nhận', processing: 'Đang xử lý', shipping: 'Đang giao', delivered: 'Hoàn thành', cancelled: 'Đã hủy' };

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('');
  const [items, setItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true); setError('');
      try {
        const [orderRes, detailRes, productRes] = await Promise.all([fetch(`${API}/don_hang/${id}`, { cache: 'no-store' }), fetch(`${API}/chi_tiet_don_hang`, { cache: 'no-store' }), fetch(`${API}/san_pham`, { cache: 'no-store' })]);
        if (!orderRes.ok || !detailRes.ok || !productRes.ok) throw new Error('Không thể tải chi tiết đơn hàng.');
        const [orderData, detailData, productData] = await Promise.all([orderRes.json(), detailRes.json(), productRes.json()]);
        if (!active) return;
        setOrder(orderData); setStatus(orderData.trang_thai || 'pending');
        setItems(detailData.filter((item) => String(item.id_don_hang) === String(orderData.id)));
        setProducts(productData);
      } catch { if (active) setError('Không tải được đơn hàng. Hãy kiểm tra JSON Server và mã đơn hàng.'); }
      finally { if (active) setLoading(false); }
    }
    load(); return () => { active = false; };
  }, [id]);

  const handleUpdateStatus = async () => {
    if (!order || status === order.trang_thai) { setSuccess('Trạng thái không thay đổi.'); return; }
    if (order.trang_thai === 'cancelled' && status !== 'cancelled') { setError('Đơn đã hủy không thể tự chuyển lại trạng thái khác trong giao diện này.'); return; }
    if (status === 'cancelled' && !window.confirm('Bạn có chắc muốn hủy đơn hàng này?')) return;
    setSaving(true); setError(''); setSuccess('');
    try {
      const response = await fetch(`${API}/don_hang/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trang_thai: status, updated_at: new Date().toISOString() }) });
      if (!response.ok) throw new Error('Cập nhật trạng thái thất bại.');
      setOrder((current) => ({ ...current, trang_thai: status, updated_at: new Date().toISOString() }));
      await fetch(`${API}/nhat_ky_hoat_dong`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hanh_dong: 'Cập nhật đơn hàng', doi_tuong: 'Đơn hàng', doi_tuong_id: order.id, mo_ta: `Đổi trạng thái ${order.ma_don_hang || order.id} thành ${status}`, created_at: new Date().toISOString() }) }).catch(() => {});
      setSuccess('Đã cập nhật trạng thái đơn hàng.');
    } catch (e) { setError(e.message || 'Lỗi kết nối JSON Server.'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="mx-auto max-w-5xl rounded-2xl border border-gray-100 bg-white p-12 text-center text-gray-500">Đang tải dữ liệu đơn hàng...</div>;
  if (!order) return <div className="mx-auto max-w-5xl rounded-2xl border border-gray-100 bg-white p-8"><div role="alert" className="mb-5 flex items-center gap-2 text-sm text-red-700"><AlertTriangle size={18}/>{error || 'Không tìm thấy đơn hàng.'}</div><Link href="/admin/don-hang" className="inline-flex items-center gap-2 font-semibold text-red-600"><ArrowLeft size={16}/> Quay lại danh sách</Link></div>;

  return <div className="mx-auto max-w-5xl pb-12"><div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-start gap-3"><Link href="/admin/don-hang" className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50" aria-label="Quay lại"><ArrowLeft size={19}/></Link><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-red-600">Chi tiết đơn hàng</p><h1 className="mt-1 text-2xl font-extrabold text-gray-900">{order.ma_don_hang || `#${order.id}`}</h1><p className="mt-2 flex items-center gap-1.5 text-sm text-gray-500"><Clock3 size={14}/> Ngày đặt: {order.thoi_diem_dat_hang ? new Date(order.thoi_diem_dat_hang).toLocaleString('vi-VN') : '—'}</p></div></div><div className="flex flex-col gap-2 sm:flex-row"><select value={status} onChange={(e)=>setStatus(e.target.value)} disabled={order.trang_thai==='cancelled'} className="rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm font-semibold outline-none focus:border-red-400 disabled:bg-gray-100"><option value="pending">Chờ xác nhận</option><option value="processing">Đang xử lý</option><option value="shipping">Đang giao</option><option value="delivered">Hoàn thành</option><option value="cancelled">Đã hủy</option></select><button onClick={handleUpdateStatus} disabled={saving || order.trang_thai==='cancelled'} className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"><Save size={16}/>{saving?'Đang lưu...':'Lưu trạng thái'}</button></div></div>
    {error&&<div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}{success&&<div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{success}</div>}
    <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3"><div className="rounded-2xl border border-gray-100 bg-white p-4"><p className="text-xs text-gray-500">Trạng thái đơn hàng</p><p className="mt-2 font-bold text-gray-900">{statusNames[order.trang_thai]||order.trang_thai||'Chưa cập nhật'}</p></div><div className="rounded-2xl border border-gray-100 bg-white p-4"><p className="text-xs text-gray-500">Thanh toán</p><p className="mt-2 font-bold text-gray-900">{order.trang_thai_thanh_toan==='paid'?'Đã thanh toán':'Chưa thanh toán'}</p></div><div className="rounded-2xl border border-gray-100 bg-white p-4"><p className="text-xs text-gray-500">Tổng thanh toán</p><p className="mt-2 text-xl font-extrabold text-red-600">{money(order.tong_tien_cuoi_cung ?? order.so_tien_thanh_toan)}</p></div></div>
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3"><div className="space-y-6 lg:col-span-2"><section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"><div className="flex items-center gap-2 border-b border-gray-100 p-5"><Package size={19} className="text-red-600"/><h2 className="font-bold text-gray-900">Sản phẩm trong đơn</h2></div>{items.length===0?<p className="p-6 text-sm text-gray-500">Không có chi tiết sản phẩm liên kết với đơn hàng này.</p>:<div className="overflow-x-auto"><table className="w-full min-w-[450px] text-left text-sm"><thead className="bg-gray-50 text-xs uppercase text-gray-400"><tr><th className="p-4">Sản phẩm</th><th className="p-4 text-right">Đơn giá</th><th className="p-4 text-center">SL</th><th className="p-4 text-right">Thành tiền</th></tr></thead><tbody className="divide-y divide-gray-100">{items.map((item)=>{const product=products.find((p)=>String(p.id)===String(item.id_san_pham));return <tr key={item.id}><td className="p-4"><p className="font-semibold text-gray-800">{product?.ten_san_pham||`Sản phẩm #${item.id_san_pham}`}</p><p className="mt-1 text-xs text-gray-500">SKU: {product?.sku||'—'}</p></td><td className="p-4 text-right text-gray-600">{money(item.gia)}</td><td className="p-4 text-center font-semibold">{Number(item.so_luong||0)}</td><td className="p-4 text-right font-bold text-gray-900">{money(Number(item.gia||0)*Number(item.so_luong||0))}</td></tr>;})}</tbody></table></div>}<div className="space-y-2 border-t border-gray-100 p-5 text-sm"><div className="flex justify-between gap-3 text-gray-500"><span>Phí giao hàng</span><span>{money(order.phi_giao_hang)}</span></div>{order.ma_giam_gia&&<div className="flex justify-between gap-3 text-gray-500"><span>Mã giảm giá</span><span>{order.ma_giam_gia}</span></div>}<div className="flex justify-between gap-3 border-t border-gray-100 pt-3 text-base"><span className="font-bold text-gray-900">Tổng thanh toán</span><span className="font-extrabold text-red-600">{money(order.tong_tien_cuoi_cung)}</span></div></div></section>
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"><h2 className="mb-4 flex items-center gap-2 font-bold text-gray-900"><CreditCard size={18} className="text-red-600"/>Thông tin thanh toán</h2><div className="grid gap-4 sm:grid-cols-2"><div><p className="text-xs text-gray-500">Phương thức</p><p className="mt-1 font-semibold text-gray-800">{String(order.phuong_thuc_thanh_toan||'Chưa cập nhật').toUpperCase()}</p></div><div><p className="text-xs text-gray-500">Mã giao dịch</p><p className="mt-1 break-all font-semibold text-gray-800">{order.ma_giao_dich||'—'}</p></div><div><p className="text-xs text-gray-500">Thời điểm thanh toán</p><p className="mt-1 font-semibold text-gray-800">{order.thoi_diem_thanh_toan?new Date(order.thoi_diem_thanh_toan).toLocaleString('vi-VN'):'—'}</p></div></div></section></div>
    <div className="space-y-6"><section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"><h2 className="mb-4 flex items-center gap-2 border-b border-gray-100 pb-3 font-bold text-gray-900"><User size={18} className="text-red-600"/>Thông tin nhận hàng</h2><div className="space-y-3 text-sm"><p className="font-bold text-gray-900">{order.ten_nguoi_nhan||'—'}</p><p className="text-gray-600">SĐT: {order.dien_thoai_nguoi_nhan||'—'}</p><p className="flex items-start gap-2 text-gray-600"><MapPin size={16} className="mt-0.5 shrink-0 text-gray-400"/>{order.dia_chi_nguoi_nhan||'Chưa cập nhật địa chỉ'}</p></div></section><section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"><h2 className="mb-3 font-bold text-gray-900">Lưu ý trạng thái</h2><p className="text-sm leading-6 text-gray-500">Chỉ chuyển đơn sang “Hoàn thành” khi đã giao hàng. Đơn đã hủy bị khóa cập nhật trạng thái để tránh thay đổi ngoài ý muốn.</p></section></div></div>
  </div>;
}
