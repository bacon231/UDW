"use client";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Upload, Save } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function AddProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  
  // State lưu trữ dữ liệu form
  const [formData, setFormData] = useState({
    ten_san_pham: '',
    id_danh_muc: 1, // Mặc định là danh mục 1
    sku: '',
    gia: '',
    so_luong_ton_kho: '',
    hinh_chinh: '',
    mo_ta_ngan: '',
    trang_thai: 'hien'
  });

  // Gọi API lấy danh sách danh mục để đổ vào thẻ <select>
  useEffect(() => {
    fetch('http://localhost:4000/danh_muc_san_pham')
      .then(res => res.json())
      .then(data => setCategories(data));
  }, []);

  // Hàm bắt sự kiện khi bạn gõ chữ vào các ô input
  const handleChange = (e) => {
    const { name, value } = e.target;
    // Nếu là giá, tồn kho hoặc id danh mục thì ép kiểu về số (Number), còn lại để là chuỗi (String)
    const isNumberField = ['gia', 'so_luong_ton_kho', 'id_danh_muc'].includes(name);
    setFormData(prev => ({ ...prev, [name]: isNumberField ? Number(value) : value }));
  };

  // Hàm GỬI DỮ LIỆU LÊN SERVER (Thêm mới)
  const handleSubmit = async (e) => {
    e.preventDefault(); // Chặn việc tự động load lại trang của form
    
    try {
      const res = await fetch('http://localhost:4000/san_pham', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          so_lan_xem: 0, // Mặc định sản phẩm mới chưa có ai xem
          created_at: new Date().toISOString()
        })
      });

      if(res.ok) {
        alert("Thêm sản phẩm thành công!");
        router.push('/admin/san-pham'); // Chuyển hướng về trang danh sách
        router.refresh(); // Làm mới dữ liệu
      }
    } catch (err) {
      alert("Lỗi khi thêm sản phẩm!");
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/san-pham" className="w-10 h-10 rounded-xl bg-white border flex items-center justify-center text-gray-600 hover:bg-gray-50 transition shadow-sm">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Thêm sản phẩm mới 🎸</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tên sản phẩm *</label>
            <input required type="text" name="ten_san_pham" value={formData.ten_san_pham} onChange={handleChange} placeholder="Ví dụ: Guitar Yamaha..." className="w-full px-4 py-3 rounded-xl border outline-none focus:border-red-500 text-sm" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Danh mục *</label>
              <select name="id_danh_muc" value={formData.id_danh_muc} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border outline-none focus:border-red-500 text-sm cursor-pointer">
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.ten}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mã sản phẩm (SKU)</label>
              <input type="text" name="sku" value={formData.sku} onChange={handleChange} placeholder="Ví dụ: YAM-01" className="w-full px-4 py-3 rounded-xl border outline-none focus:border-red-500 text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Giá bán (VNĐ) *</label>
              <input required type="number" name="gia" value={formData.gia} onChange={handleChange} placeholder="3500000" className="w-full px-4 py-3 rounded-xl border outline-none focus:border-red-500 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Số lượng tồn kho *</label>
              <input required type="number" name="so_luong_ton_kho" value={formData.so_luong_ton_kho} onChange={handleChange} placeholder="20" className="w-full px-4 py-3 rounded-xl border outline-none focus:border-red-500 text-sm" />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Đường dẫn ảnh (URL) *</label>
            <input required type="text" name="hinh_chinh" value={formData.hinh_chinh} onChange={handleChange} placeholder="https://..." className="w-full px-4 py-3 rounded-xl border outline-none focus:border-red-500 text-sm" />
            <p className="text-xs text-gray-400 mt-1">*(Tạm thời dán link ảnh từ web khác vào đây cho nhanh)*</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-4">
          <Link href="/admin/san-pham" className="px-6 py-3 rounded-xl bg-white border text-gray-700 font-bold hover:bg-gray-50 transition text-sm">
            Hủy bỏ
          </Link>
          <button type="submit" className="px-8 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold transition shadow-lg text-sm uppercase flex items-center gap-2">
            <Save className="w-4 h-4" /> Lưu sản phẩm
          </button>
        </div>
      </form>
    </div>
  );
}