"use client";
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Save } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id; // Lấy ID từ URL (VD: localhost:3000/admin/san-pham/sua/1 -> id = 1)

  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    ten_san_pham: '',
    id_danh_muc: 1,
    sku: '',
    gia: '',
    so_luong_ton_kho: '',
    hinh_chinh: '',
    trang_thai: 'hien'
  });

  useEffect(() => {
    // 1. Lấy danh sách danh mục
    fetch('http://localhost:4000/danh_muc_san_pham')
      .then(res => res.json())
      .then(data => setCategories(data));

    // 2. Lấy dữ liệu của sản phẩm đang cần sửa đổ vào form
    fetch(`http://localhost:4000/san_pham/${id}`)
      .then(res => res.json())
      .then(data => {
        setFormData({
          ten_san_pham: data.ten_san_pham,
          id_danh_muc: data.id_danh_muc,
          sku: data.sku,
          gia: data.gia,
          so_luong_ton_kho: data.so_luong_ton_kho,
          hinh_chinh: data.hinh_chinh,
          trang_thai: data.trang_thai || 'hien'
        });
      });
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const isNumberField = ['gia', 'so_luong_ton_kho', 'id_danh_muc'].includes(name);
    setFormData(prev => ({ ...prev, [name]: isNumberField ? Number(value) : value }));
  };

  // Hàm GỬI DỮ LIỆU CẬP NHẬT (Method PUT)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:4000/san_pham/${id}`, {
        method: 'PUT', // Dùng PUT để ghi đè dữ liệu cũ
        headers: { 'Content-Type': 'application/json' },
        // Lấy lại dữ liệu cũ trên db, chỉ đè formData mới lên
        body: JSON.stringify({
          ...formData,
          updated_at: new Date().toISOString()
        })
      });

      if(res.ok) {
        alert("Cập nhật sản phẩm thành công!");
        router.push('/admin/san-pham');
        router.refresh();
      }
    } catch (err) {
      alert("Lỗi khi cập nhật sản phẩm!");
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/san-pham" className="w-10 h-10 rounded-xl bg-white border flex items-center justify-center text-gray-600 hover:bg-gray-50 transition shadow-sm">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Chỉnh sửa Sản phẩm #{id} ✏️</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tên sản phẩm *</label>
            <input required type="text" name="ten_san_pham" value={formData.ten_san_pham} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border outline-none focus:border-red-500 text-sm bg-gray-50" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Danh mục *</label>
              <select name="id_danh_muc" value={formData.id_danh_muc} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border outline-none focus:border-red-500 text-sm cursor-pointer bg-gray-50">
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.ten}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mã sản phẩm (SKU)</label>
              <input type="text" name="sku" value={formData.sku} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border outline-none focus:border-red-500 text-sm bg-gray-50" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Giá bán (VNĐ) *</label>
              <input required type="number" name="gia" value={formData.gia} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border outline-none focus:border-red-500 text-sm bg-gray-50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Số lượng tồn kho *</label>
              <input required type="number" name="so_luong_ton_kho" value={formData.so_luong_ton_kho} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border outline-none focus:border-red-500 text-sm bg-gray-50" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Đường dẫn ảnh (URL) *</label>
            <input required type="text" name="hinh_chinh" value={formData.hinh_chinh} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border outline-none focus:border-red-500 text-sm bg-gray-50" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Trạng thái *</label>
            <select name="trang_thai" value={formData.trang_thai} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border outline-none focus:border-red-500 text-sm cursor-pointer bg-gray-50">
                <option value="hien">Đang bán (Hiện)</option>
                <option value="an">Ngừng bán (Ẩn)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-4">
          <Link href="/admin/san-pham" className="px-6 py-3 rounded-xl bg-white border text-gray-700 font-bold hover:bg-gray-50 transition text-sm">
            Hủy bỏ
          </Link>
          <button type="submit" className="px-8 py-3 rounded-xl bg-yellow-500 hover:bg-yellow-600 text-white font-bold transition shadow-lg text-sm uppercase flex items-center gap-2">
            <Save className="w-4 h-4" /> Cập nhật thay đổi
          </button>
        </div>
      </form>
    </div>
  );
}