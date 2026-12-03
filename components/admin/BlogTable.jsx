"use client";
import { useState } from 'react';
import { Edit, Trash2, Eye, AlertTriangle, X } from 'lucide-react';
import Link from 'next/link';

export default function BlogTable({ initialPosts, categories }) {
  const [posts, setPosts] = useState(initialPosts);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState(null);

  const getCategoryName = (id) => {
    const category = categories.find(cat => cat.id === id);
    return category ? category.ten : "Không xác định";
  };

  const openDeleteModal = (post) => {
    setPostToDelete(post);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!postToDelete) return;
    try {
      await fetch(`http://localhost:4000/bai_viet/${postToDelete.id}`, { method: 'DELETE' });
      setPosts(posts.filter(item => item.id !== postToDelete.id));
      setIsDeleteModalOpen(false);
      setPostToDelete(null);
    } catch (error) {
      alert("Lỗi xóa bài viết!");
    }
  };

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase">
              <th className="p-5 w-5/12">Bài viết</th>
              <th className="p-5 text-center">Trạng thái</th>
              <th className="p-5 text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 text-sm">
            {posts.map((post) => (
              <tr key={post.id} className="hover:bg-gray-50/80 transition">
                <td className="p-5 flex items-center gap-4">
                  <img src={post.hinh || '/images/no-image.jpg'} alt={post.tieu_de} className="w-16 h-12 object-cover rounded-lg flex-shrink-0 border" />
                  <div>
                    <h4 className="font-bold text-gray-900 line-clamp-2">{post.tieu_de}</h4>
                    <span className="text-xs text-red-600 font-medium bg-red-50 px-2 py-0.5 rounded-md">
                      {getCategoryName(post.id_danh_muc)}
                    </span>
                  </div>
                </td>
                <td className="p-5 text-center">
                  <span className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${post.trang_thai === 'hien' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {post.trang_thai === 'hien' ? 'Đã xuất bản' : 'Bản nháp'}
                  </span>
                </td>
                <td className="p-5">
                  <div className="flex items-center justify-center gap-2">
                    <button className="p-2 bg-gray-50 hover:bg-blue-50 text-gray-600 hover:text-blue-600 rounded-lg"><Eye className="w-4 h-4" /></button>
                    <Link href={`/admin/tin-tuc/sua/${post.id}`} className="p-2 bg-gray-50 hover:bg-yellow-50 text-gray-600 hover:text-yellow-600 rounded-lg"><Edit className="w-4 h-4" /></Link>
                    <button onClick={() => openDeleteModal(post)} className="p-2 bg-gray-50 hover:bg-red-50 text-gray-600 hover:text-red-600 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full mx-4 shadow-2xl relative">
            <button onClick={() => setIsDeleteModalOpen(false)} className="absolute top-4 right-4 text-gray-400"><X className="w-5 h-5" /></button>
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4"><AlertTriangle className="w-8 h-8" /></div>
            <h3 className="text-xl font-bold text-center mb-2">Xóa bài viết?</h3>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 bg-gray-100 text-gray-700 font-bold py-3 rounded-xl">Hủy</button>
              <button onClick={handleDelete} className="flex-1 bg-red-600 text-white font-bold py-3 rounded-xl">Xóa ngay</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}