import Link from 'next/link';
import { Calendar, User, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

export default async function NewsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const currentPage = Number(resolvedSearchParams?.page) || 1; 
  const itemsPerPage = 6; // Đã đổi thành 6 bài/trang (Lưới 3x2)

  // 1. Gọi API
  const [resPosts, resCategories] = await Promise.all([
    fetch('http://localhost:4000/bai_viet', { cache: 'no-store' }),
    fetch('http://localhost:4000/danh_muc_bai_viet', { cache: 'no-store' })
  ]);
  
  const allPosts = await resPosts.json();
  const categories = await resCategories.json();

  // 2. Lọc bài đang hiện và sắp xếp mới nhất lên đầu
  const activePosts = allPosts
    .filter(post => post.trang_thai === 'hien')
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  const getCategoryName = (id) => {
    const cat = categories.find(c => c.id === id);
    return cat ? cat.ten : "Tin tức";
  };

  // 3. THUẬT TOÁN TÁCH "TIN NỔI BẬT" VÀ "LƯỚI TIN TỨC"
  const featuredPost = currentPage === 1 && activePosts.length > 0 ? activePosts[0] : null;
  
  const gridPostsData = activePosts.slice(1); 
  const totalGridPosts = gridPostsData.length;
  const totalPages = Math.ceil(totalGridPosts / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentGridPosts = gridPostsData.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="bg-gray-50 min-h-screen pb-16">
      
      {/* BREADCRUMB */}
      <div className="bg-white border-b border-gray-100 mb-8">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
            <Link href="/" className="hover:text-red-600 transition">Trang chủ</Link>
            <span>/</span>
            <span className="text-gray-900 font-bold">Tin tức & Kinh nghiệm</span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4">
        
        {/* HEADER GÓC ÂM NHẠC - ĐÃ THU NHỎ FONT */}
        <div className="mb-8 text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 uppercase tracking-tight relative inline-block">
            Góc Âm Nhạc
            <span className="absolute -bottom-2 left-0 md:left-0 left-1/2 md:-translate-x-0 -translate-x-1/2 w-1/2 h-1 bg-red-600 rounded-full"></span>
          </h1>
        </div>

        {/* 4. SECTION: TIN NỔI BẬT (HERO POST) - ĐÃ THU NHỎ KÍCH THƯỚC */}
        {featuredPost && (
          <Link href={`/tin-tuc/${featuredPost.slug}`} className="block mb-12 group">
            <div className="bg-white rounded-3xl shadow-sm hover:shadow-xl hover:shadow-red-500/10 border border-gray-100 overflow-hidden flex flex-col lg:flex-row transition-all duration-500 transform hover:-translate-y-1">
              
              <div className="w-full lg:w-1/2 h-[280px] lg:h-[400px] relative overflow-hidden bg-gray-100 flex-shrink-0">
                <img 
                  src={featuredPost.hinh || 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=1200&auto=format&fit=crop'} 
                  alt={featuredPost.tieu_de} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute top-4 left-4 bg-red-600 text-white text-[10px] font-black uppercase px-3 py-1.5 rounded-lg shadow-md tracking-wider">
                  Tin Mới Nhất
                </div>
              </div>

              <div className="w-full lg:w-1/2 p-6 lg:p-8 flex flex-col justify-center">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-[10px] font-black text-red-600 uppercase tracking-wider bg-red-50 px-2.5 py-1 rounded-md">
                    {getCategoryName(featuredPost.id_danh_muc)}
                  </span>
                  <span className="text-xs text-gray-500 font-medium flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(featuredPost.created_at).toLocaleDateString('vi-VN')}
                  </span>
                </div>

                <h2 className="text-2xl lg:text-3xl font-extrabold text-gray-900 mb-4 leading-snug group-hover:text-red-600 transition-colors line-clamp-3">
                  {featuredPost.tieu_de}
                </h2>
                
                <p className="text-gray-600 text-sm leading-relaxed mb-6 line-clamp-3">
                  {featuredPost.mo_ta_ngan}
                </p>

                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-gray-900 font-bold">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 border border-gray-200">
                      <User className="w-4 h-4" />
                    </div>
                    Admin
                  </div>
                  <div className="flex items-center gap-1.5 text-red-600 font-black uppercase text-xs">
                    Đọc tiếp <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </div>
              </div>
            </div>
          </Link>
        )}

        {/* ĐỀ MỤC TIN TỨC HIỆN TẠI */}
        {currentGridPosts.length > 0 && (
          <div className="flex items-center justify-between border-b border-gray-200 pb-3 mb-6">
            <h2 className="text-xl font-bold text-gray-900 uppercase">
              {currentPage === 1 ? 'Tin tức hiện tại' : `Tin tức - Trang ${currentPage}`}
            </h2>
          </div>
        )}

        {/* 5. LƯỚI TIN TỨC (3x2) - ĐÃ THU NHỎ COMPONENT */}
        {currentGridPosts.length === 0 && !featuredPost ? (
          <div className="bg-white p-10 text-center rounded-2xl shadow-sm border border-gray-100">
            <p className="text-lg font-bold text-gray-500">Chưa có bài viết nào được đăng.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {currentGridPosts.map((post) => (
              <Link 
                href={`/tin-tuc/${post.slug}`} 
                key={post.id} 
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 flex flex-col group hover:-translate-y-1.5 hover:shadow-lg hover:shadow-red-500/10 transition-all duration-300"
              >
                {/* Ảnh thẻ nhỏ hơn */}
                <div className="h-48 bg-gray-100 relative overflow-hidden flex items-center justify-center">
                  <img src={post.hinh || 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=800&auto=format&fit=crop'} alt={post.tieu_de} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                
                <div className="p-5 md:p-6 flex flex-col flex-grow">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[9px] font-black text-red-600 uppercase bg-red-50 px-2 py-1 rounded tracking-wider">{getCategoryName(post.id_danh_muc)}</span>
                    <span className="text-[11px] text-gray-400 font-medium flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(post.created_at).toLocaleDateString('vi-VN')}</span>
                  </div>
                  {/* Font tiêu đề giảm về text-lg */}
                  <h3 className="font-extrabold text-lg text-gray-900 mb-2 group-hover:text-red-600 transition-colors line-clamp-2 leading-snug">{post.tieu_de}</h3>
                  {/* Mô tả ngắn giảm về text-xs */}
                  <p className="text-gray-500 text-xs line-clamp-3 mb-5 leading-relaxed">{post.mo_ta_ngan}</p>
                  
                  <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-50">
                    <div className="flex items-center gap-2 text-[11px] text-gray-500 font-bold">
                      <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-gray-400"><User className="w-3 h-3" /></div>Admin
                    </div>
                    <span className="text-red-600 font-black text-[11px] uppercase group-hover:tracking-wider transition-all duration-300">Chi tiết</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* 6. GIAO DIỆN PHÂN TRANG */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2">
            {currentPage > 1 && (
              <Link href={`/tin-tuc?page=${currentPage - 1}`} className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-red-600 transition shadow-sm bg-white"><ChevronLeft className="w-4 h-4" /></Link>
            )}
            
            {Array.from({ length: totalPages }).map((_, index) => {
              const pageNum = index + 1;
              return (
                <Link key={pageNum} href={`/tin-tuc?page=${pageNum}`} className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-bold transition shadow-sm ${currentPage === pageNum ? 'bg-red-600 text-white border-transparent' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-red-600'}`}>
                  {pageNum}
                </Link>
              );
            })}

            {currentPage < totalPages && (
              <Link href={`/tin-tuc?page=${currentPage + 1}`} className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-red-600 transition shadow-sm bg-white"><ChevronRight className="w-4 h-4" /></Link>
            )}
          </div>
        )}

      </div>
    </div>
  );
}