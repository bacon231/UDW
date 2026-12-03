import Link from 'next/link';
import { Calendar, ArrowLeft, Share2 } from 'lucide-react';

export default async function NewsDetailPage({ params }) {
  // Bắt buộc dùng await cho params trong Next.js 16
  const resolvedParams = await params;
  const slug = resolvedParams.slug;

  // 1. Gọi API lấy bài viết dựa vào slug
  const resNews = await fetch(`http://localhost:4000/bai_viet?slug=${slug}`, { cache: 'no-store' });
  const dataNews = await resNews.json();

  // 2. Gọi API lấy toàn bộ bài viết để làm mục "Bài viết liên quan"
  const resAllNews = await fetch('http://localhost:4000/bai_viet', { cache: 'no-store' });
  const allNews = await resAllNews.json();

  // Xử lý nếu nhập sai URL (không tìm thấy bài viết)
  if (dataNews.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Bài viết không tồn tại!</h2>
        <Link href="/tin-tuc" className="text-red-600 font-bold hover:underline flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Quay lại danh sách tin tức
        </Link>
      </div>
    );
  }

  const post = dataNews[0];

  // Lấy ngẫu nhiên 3 bài viết khác (trừ bài hiện tại đang xem) để làm gợi ý
  const relatedPosts = allNews
    .filter(p => p.id !== post.id && p.trang_thai === 'hien')
    .slice(0, 3);

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4">
        
        {/* Nút quay lại */}
        <Link href="/tin-tuc" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-red-600 transition mb-8">
          <ArrowLeft className="w-4 h-4" /> Quay lại tin tức
        </Link>

        {/* KHUNG BÀI VIẾT CHÍNH */}
        <article className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 mb-12">
          {/* Hình ảnh Cover lớn */}
          <div className="w-full h-[300px] md:h-[450px] relative bg-gray-200">
            <img src={post.hinh || '/images/no-image.jpg'} alt={post.tieu_de} className="w-full h-full object-cover" />
          </div>

          <div className="p-6 md:p-12">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                <Calendar className="w-4 h-4 text-red-600" />
                {new Date(post.created_at).toLocaleDateString('vi-VN')}
              </div>
              
              {/* Nút giả lập chia sẻ */}
              <button className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-red-600 transition">
                <Share2 className="w-4 h-4" /> Chia sẻ
              </button>
            </div>

            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-6 leading-tight">
              {post.tieu_de}
            </h1>
            
            <p className="text-lg text-gray-600 font-medium italic mb-8 border-l-4 border-red-600 pl-4 py-1 bg-red-50/50 rounded-r-xl">
              {post.mo_ta_ngan}
            </p>

            {/* Nội dung bài viết */}
            <div className="prose max-w-none text-gray-700 leading-loose text-[17px] whitespace-pre-wrap">
              {post.noi_dung || 'Nội dung đang được cập nhật...'}
            </div>
          </div>
        </article>

        {/* TIN TỨC LIÊN QUAN */}
        {relatedPosts.length > 0 && (
          <div className="mt-16 border-t border-gray-200 pt-12">
            <h3 className="text-2xl font-bold text-gray-900 mb-8 uppercase text-center">Có thể bạn quan tâm</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((related) => (
                <Link href={`/tin-tuc/${related.slug}`} key={related.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 group">
                  <div className="h-40 bg-gray-200 overflow-hidden relative">
                    <img src={related.hinh || '/images/no-image.jpg'} alt={related.tieu_de} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-red-600 font-bold mb-2">
                      {new Date(related.created_at).toLocaleDateString('vi-VN')}
                    </div>
                    <h4 className="font-bold text-gray-900 line-clamp-2 group-hover:text-red-600 transition-colors leading-snug">
                      {related.tieu_de}
                    </h4>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}