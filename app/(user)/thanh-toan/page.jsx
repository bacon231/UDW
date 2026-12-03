"use client";
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, ShoppingBag, Truck } from 'lucide-react';

const API = 'http://localhost:4000';
const USER_ID = 2; // Tài khoản mô phỏng hiện được dùng trong luồng giỏ hàng.
const money = (n) => `${Number(n || 0).toLocaleString('vi-VN')}₫`;

export default function CheckoutPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponMessage, setCouponMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successOrder, setSuccessOrder] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '', city: '', district: '', address: '', note: '', payment: 'cod' });

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(`${API}/gio_hang?id_user=${USER_ID}`).then(r => { if (!r.ok) throw new Error('Không tải được giỏ hàng'); return r.json(); }),
      fetch(`${API}/san_pham`).then(r => { if (!r.ok) throw new Error('Không tải được sản phẩm'); return r.json(); })
    ]).then(([cart, products]) => {
      if (!active) return;
      setItems(cart.map(row => ({ ...row, product: products.find(p => String(p.id) === String(row.id_san_pham)) })).filter(row => row.product));
      setLoading(false);
    }).catch(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const subtotal = useMemo(() => items.reduce((sum, row) => sum + Number(row.product?.gia || 0) * Number(row.so_luong || 0), 0), [items]);
  const discount = coupon ? Math.min(subtotal, coupon.discount_type === 'percent' ? subtotal * Number(coupon.discount_value) / 100 : Number(coupon.discount_value), Number(coupon.max_discount_amount || Infinity)) : 0;
  const shipping = subtotal > 0 ? (subtotal >= 2000000 ? 0 : 40000) : 0;
  const total = Math.max(0, subtotal - discount + shipping);
  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  async function applyCoupon() {
    setCouponMessage(''); setCoupon(null);
    const code = couponInput.trim().toUpperCase();
    if (!code) { setCouponMessage('Vui lòng nhập mã giảm giá.'); return; }
    try {
      const response = await fetch(`${API}/phieu_giam_gia`);
      const all = await response.json();
      const found = all.find(c => String(c.ma_phieu).toUpperCase() === code && (c.is_active === 1 || c.is_active === true || c.is_active === '1'));
      const now = Date.now();
      if (!found) { setCouponMessage('Mã giảm giá không hợp lệ hoặc đã bị tắt.'); return; }
      if (found.starts_at && now < new Date(found.starts_at).getTime()) { setCouponMessage('Mã giảm giá chưa đến thời gian sử dụng.'); return; }
      if (found.ends_at && now > new Date(found.ends_at).getTime()) { setCouponMessage('Mã giảm giá đã hết hạn.'); return; }
      if (subtotal < Number(found.min_order_amount || 0)) { setCouponMessage(`Đơn hàng cần đạt tối thiểu ${money(found.min_order_amount)}.`); return; }
      setCoupon(found); setCouponMessage(`Áp dụng mã ${found.ma_phieu} thành công.`);
    } catch { setCouponMessage('Không thể kiểm tra mã giảm giá. Hãy kiểm tra JSON Server.'); }
  }

  async function placeOrder(event) {
    event.preventDefault();
    if (!items.length) { alert('Giỏ hàng đang trống.'); return; }
    if (!form.name.trim() || !form.phone.trim() || !form.city || !form.district.trim() || !form.address.trim()) { alert('Vui lòng điền đầy đủ các thông tin giao hàng bắt buộc.'); return; }
    if (!/^[0-9+()\-\s]{8,16}$/.test(form.phone.trim())) { alert('Số điện thoại chưa hợp lệ.'); return; }
    setSubmitting(true);
    try {
      const now = new Date().toISOString();
      const orderCode = `DH${new Date().toISOString().slice(0,10).replaceAll('-', '')}-${String(Date.now()).slice(-6)}`;
      const orderPayload = {
        ma_don_hang: orderCode, id_user: USER_ID, trang_thai: 'pending', thoi_diem_dat_hang: now,
        phuong_thuc_thanh_toan: form.payment, trang_thai_thanh_toan: 'unpaid', thoi_diem_thanh_toan: null,
        so_tien_thanh_toan: total, ma_giao_dich: null, ten_nguoi_nhan: form.name.trim(), dien_thoai_nguoi_nhan: form.phone.trim(),
        email_nguoi_nhan: form.email.trim(), dia_chi_nguoi_nhan: `${form.address.trim()}, ${form.district.trim()}, ${form.city}`,
        ghi_chu: form.note.trim(), phi_giao_hang: shipping, id_phieu_giam_gia: coupon?.id ?? null,
        ma_giam_gia: coupon?.ma_phieu ?? null, tong_tien_cuoi_cung: total, tam_tinh: subtotal, tien_giam: discount,
        created_at: now, updated_at: now
      };
      const orderRes = await fetch(`${API}/don_hang`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(orderPayload) });
      if (!orderRes.ok) throw new Error('Không lưu được đơn hàng');
      const order = await orderRes.json();
      const detailResults = await Promise.all(items.map(row => fetch(`${API}/chi_tiet_don_hang`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_don_hang: order.id, id_san_pham: row.product.id, gia: Number(row.product.gia), so_luong: Number(row.so_luong), created_at: now })
      })));
      if (detailResults.some(r => !r.ok)) throw new Error('Đơn hàng đã tạo nhưng một số chi tiết chưa lưu được');
      await Promise.all(items.map(row => fetch(`${API}/gio_hang/${row.id}`, { method: 'DELETE' })));
      setSuccessOrder(order);
      setItems([]);
    } catch (error) {
      alert(`${error.message || 'Có lỗi khi đặt hàng.'} Hãy kiểm tra API tại localhost:4000 rồi thử lại.`);
    } finally { setSubmitting(false); }
  }

  if (loading) return <main className="min-h-screen bg-gray-50 p-12 text-center">Đang tải thông tin thanh toán...</main>;
  if (successOrder) return <main className="min-h-[70vh] bg-gray-50 px-4 py-16"><div className="mx-auto max-w-xl rounded-3xl bg-white p-8 text-center shadow-sm"><CheckCircle2 className="mx-auto mb-4 h-16 w-16 text-green-600"/><h1 className="mb-2 text-2xl font-extrabold text-gray-900">Đặt hàng thành công!</h1><p className="text-gray-600">Mã đơn hàng của bạn là</p><p className="my-3 text-xl font-extrabold text-red-600">{successOrder.ma_don_hang}</p><p className="mb-6 text-gray-600">Tổng thanh toán: <strong>{money(successOrder.tong_tien_cuoi_cung)}</strong>. Đơn hàng đã được lưu vào hệ thống demo.</p><div className="flex flex-wrap justify-center gap-3"><Link className="rounded-xl bg-red-600 px-5 py-3 font-bold text-white" href="/">Về trang chủ</Link><Link className="rounded-xl border px-5 py-3 font-bold text-gray-700" href="/admin/don-hang">Xem đơn hàng quản trị</Link></div></div></main>;

  if (!items.length) return <main className="min-h-screen bg-gray-50 px-4 py-20 text-center"><ShoppingBag className="mx-auto mb-4 h-12 w-12 text-gray-300"/><h1 className="mb-2 text-2xl font-bold text-gray-900">Giỏ hàng đang trống</h1><p className="mb-6 text-gray-500">Hãy thêm sản phẩm trước khi thanh toán.</p><Link href="/san-pham" className="rounded-xl bg-red-600 px-6 py-3 font-bold text-white">Tiếp tục mua sắm</Link></main>;

  return <main className="min-h-screen bg-gray-50 py-10"><div className="mx-auto max-w-6xl px-4"><Link href="/gio-hang" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-red-600"><ArrowLeft size={16}/> Quay lại giỏ hàng</Link><h1 className="mb-8 text-3xl font-extrabold text-gray-900">Thanh toán đơn hàng</h1><form onSubmit={placeOrder} className="grid grid-cols-1 gap-8 lg:grid-cols-5"><section className="space-y-6 lg:col-span-3"><div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-8"><h2 className="mb-6 flex items-center gap-2 text-lg font-bold text-gray-800"><Truck className="text-red-600"/> Thông tin giao hàng</h2><div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{[['name','Họ và tên *','text','Nguyễn Văn A'],['phone','Số điện thoại *','tel','09xxxxxxxx'],['email','Email','email','email@example.com']].map(([key,label,type,placeholder])=><div key={key} className={key==='email'?'sm:col-span-2':''}><label className="mb-1 block text-sm font-medium text-gray-700">{label}</label><input value={form[key]} onChange={e=>update(key,e.target.value)} type={type} placeholder={placeholder} required={['name','phone'].includes(key)} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-500"/></div>)}<div><label className="mb-1 block text-sm font-medium text-gray-700">Tỉnh / Thành phố *</label><select value={form.city} onChange={e=>update('city',e.target.value)} required className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm"><option value="">Chọn tỉnh/thành</option>{['TP. Hồ Chí Minh','Hà Nội','Đà Nẵng','Đồng Nai','Bình Dương','Cần Thơ','Khác'].map(v=><option key={v}>{v}</option>)}</select></div><div><label className="mb-1 block text-sm font-medium text-gray-700">Quận / Huyện *</label><input value={form.district} onChange={e=>update('district',e.target.value)} required placeholder="Quận / huyện" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-500"/></div><div className="sm:col-span-2"><label className="mb-1 block text-sm font-medium text-gray-700">Địa chỉ cụ thể *</label><input value={form.address} onChange={e=>update('address',e.target.value)} required placeholder="Số nhà, tên đường, phường/xã" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-500"/></div><div className="sm:col-span-2"><label className="mb-1 block text-sm font-medium text-gray-700">Ghi chú đơn hàng</label><textarea value={form.note} onChange={e=>update('note',e.target.value)} rows={3} placeholder="Ghi chú giao hàng (không bắt buộc)" className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-500"/></div></div></div><div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-8"><h2 className="mb-5 text-lg font-bold text-gray-800">Phương thức thanh toán</h2><div className="space-y-3">{[['cod','Thanh toán khi nhận hàng (COD)','Thanh toán tiền mặt khi nhận hàng.'],['bank','Chuyển khoản ngân hàng','Mô phỏng lựa chọn chuyển khoản; chưa kết nối ngân hàng.'],['momo','Ví MoMo','Mô phỏng lựa chọn ví; chưa tích hợp cổng thanh toán.']].map(([value,title,desc])=><label key={value} className={`flex cursor-pointer gap-3 rounded-xl border p-4 ${form.payment===value?'border-red-500 bg-red-50':'border-gray-200'}`}><input type="radio" name="payment" value={value} checked={form.payment===value} onChange={e=>update('payment',e.target.value)} className="mt-1 accent-red-600"/><span><strong className="block text-gray-800">{title}</strong><span className="text-xs text-gray-500">{desc}</span></span></label>)}</div></div></section><aside className="lg:col-span-2"><div className="sticky top-6 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm"><h2 className="mb-5 border-b pb-4 text-lg font-bold text-gray-800">Đơn hàng ({items.length} sản phẩm)</h2><div className="mb-6 max-h-72 space-y-4 overflow-y-auto">{items.map(row=><div key={row.id} className="flex gap-3"><img src={row.product.hinh_chinh||'/images/instrument-placeholder.svg'} alt={row.product.ten_san_pham} className="h-16 w-16 rounded-xl border bg-gray-50 object-contain p-1"/><div className="min-w-0 flex-1"><p className="line-clamp-2 text-sm font-semibold text-gray-800">{row.product.ten_san_pham}</p><p className="mt-1 text-xs text-gray-500">SL: {row.so_luong}</p></div><strong className="whitespace-nowrap text-sm text-red-600">{money(Number(row.product.gia)*Number(row.so_luong))}</strong></div>)}</div><div className="mb-5 rounded-xl bg-gray-50 p-3"><label className="mb-2 block text-sm font-semibold text-gray-700">Mã giảm giá</label><div className="flex gap-2"><input value={couponInput} onChange={e=>setCouponInput(e.target.value)} placeholder="Nhập mã giảm giá" className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm uppercase outline-none focus:border-red-500"/><button type="button" onClick={applyCoupon} className="rounded-lg bg-gray-900 px-3 py-2 text-sm font-bold text-white hover:bg-red-600">Áp dụng</button></div>{couponMessage&&<p className={`mt-2 text-xs ${coupon?'text-green-700':'text-red-600'}`}>{couponMessage}</p>}</div><div className="space-y-3 border-t pt-4 text-sm"><div className="flex justify-between text-gray-600"><span>Tạm tính</span><span>{money(subtotal)}</span></div><div className="flex justify-between text-gray-600"><span>Phí vận chuyển</span><span>{shipping===0?'Miễn phí':money(shipping)}</span></div>{discount>0&&<div className="flex justify-between text-green-700"><span>Giảm giá</span><span>-{money(discount)}</span></div>}</div><div className="mt-5 flex items-end justify-between border-t pt-5"><span className="font-bold text-gray-900">Tổng cộng</span><strong className="text-2xl font-extrabold text-red-600">{money(total)}</strong></div><button disabled={submitting} type="submit" className="mt-6 w-full rounded-xl bg-red-600 py-4 font-extrabold text-white shadow-lg shadow-red-100 transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60">{submitting?'ĐANG TẠO ĐƠN HÀNG...':'XÁC NHẬN ĐẶT HÀNG'}</button><p className="mt-3 text-center text-xs text-gray-400">Đơn hàng demo được lưu vào JSON Server.</p></div></aside></form></div></main>;
}
