"use client";
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Save } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function EditBlogPage() {
  const router = useRouter();
  const { id } = useParams();
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({ tieu_de: '', id_danh_muc: 1, mo_ta_ngan: '', noi_dung: '', hinh: '', trang_thai: 'hien' });

  useEffect(() => {
    fetch('http://localhost:4000/danh_muc_bai_viet').then(res => res.json()).then(data => setCategories(data));
    fetch(`http://localhost:4000/bai_viet/${id}`).then(res => res.json()).then(data => setFormData(data));
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'id_danh_muc' ? Number(value) : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:4000/bai_viet/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, updated_at: new Date().toISOString() })
      });
      if(res.ok) {
        alert("Cập nhật bài viết thành công!");
        router.push('/admin/tin-tuc');
        router.refresh();
      }
    } catch (err) { alert("Lỗi!"); }
  };

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/tin-tuc" className="w-10 h-10 rounded-xl bg-white border flex items-center justify-center"><ArrowLeft className="w-5 h-5" /></Link>
        <h1 className="text-2xl font-bold">Chỉnh sửa bài viết #{id} ✏️</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white p-8 rounded-3xl border shadow-sm space-y-5">
          <div><label className="block mb-2 text-sm font-medium">Tiêu đề *</label><input required type="text" name="tieu_de" value={formData.tieu_de} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border bg-gray-50" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-2 text-sm font-medium">Danh mục *</label>
              <select name="id_danh_muc" value={formData.id_danh_muc} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border bg-gray-50">
                {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.ten}</option>)}
              </select>
            </div>
            <div>
              <label className="block mb-2 text-sm font-medium">Trạng thái</label>
              <select name="trang_thai" value={formData.trang_thai} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border bg-gray-50">
                <option value="hien">Đã xuất bản</option>
                <option value="an">Bản nháp</option>
              </select>
            </div>
          </div>
          <div><label className="block mb-2 text-sm font-medium">Link ảnh Thumbnail *</label><input required type="text" name="hinh" value={formData.hinh} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border bg-gray-50" /></div>
          <div><label className="block mb-2 text-sm font-medium">Mô tả ngắn</label><input type="text" name="mo_ta_ngan" value={formData.mo_ta_ngan} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border bg-gray-50" /></div>
          <div><label className="block mb-2 text-sm font-medium">Nội dung</label><textarea name="noi_dung" value={formData.noi_dung} onChange={handleChange} rows="6" className="w-full px-4 py-3 rounded-xl border bg-gray-50"></textarea></div>
        </div>
        <div className="flex justify-end gap-4">
          <button type="submit" className="px-8 py-3 rounded-xl bg-yellow-500 text-white font-bold flex items-center gap-2"><Save className="w-4 h-4" /> Cập nhật thay đổi</button>
        </div>
      </form>
    </div>
  );
}