import Link from 'next/link';
import { ShoppingCart, Star, Filter, ChevronLeft, ChevronRight } from 'lucide-react';

export default async function CategoryPage({ params, searchParams }) {
  // SỬA LỖI NEXT.JS 16: Phải dùng await để lấy params và searchParams
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  
  const slug = resolvedParams.slug; // Lấy chữ "guitar", "piano"...
  const currentPage = Number(resolvedSearchParams.page) || 1; 
  const itemsPerPage = 9; 

  // 1. Lấy danh sách các danh mục
  const resCategories = await fetch('http://localhost:4000/danh_muc_san_pham', { cache: 'no-store' });
  const categories = await resCategories.json();

  // 2. Tìm danh mục hiện tại dựa vào slug trên URL
  const currentCategory = categories.find(c => c.slug === slug);

  // NẾU KHÔNG TÌM THẤY DANH MỤC SẼ VÀO ĐÂY
  if (!currentCategory) {
    return <div className="py-20 text-center font-bold text-2xl text-gray-500">Danh mục "{slug}" không tồn tại!</div>;
  }

  // 3. Gọi API lấy toàn bộ sản phẩm
  const resProducts = await fetch('http://localhost:4000/san_pham', { cache: 'no-store' });
  const allProducts = await resProducts.json();
  
  // 4. LỌC: Chỉ lấy sản phẩm có id_danh_muc khớp với danh mục hiện tại (ĐÃ FIX LỖI KIỂU DỮ LIỆU BẰNG NUMBER)
  const activeProducts = allProducts.filter(p => p.trang_thai === 'hien' && Number(p.id_danh_muc) === Number(currentCategory.id));

  const totalProducts = activeProducts.length;
  const totalPages = Math.ceil(totalProducts / itemsPerPage);
  
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentProducts = activeProducts.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4">
        
        <div className="flex flex-col lg:flex-row gap-8">
          {/* SIDEBAR BỘ LỌC */}
          <div className="w-full lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-28 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Filter className="w-5 h-5 text-red-600" /> Danh mục
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link href="/san-pham" className="text-sm font-medium text-gray-600 hover:text-red-600 transition">
                    Tất cả sản phẩm
                  </Link>
                </li>
                {categories.map(cat => (
                  <li key={cat.id}>
                    <Link href={`/danh-muc/${cat.slug}`} className={`text-sm transition font-medium ${cat.slug === slug ? 'text-red-600 font-bold' : 'text-gray-600 hover:text-red-600'}`}>
                      {cat.ten}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex-1">
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between mb-6">
              <h1 className="text-xl font-bold text-gray-900">
                Lựa chọn <span className="text-red-600">{currentCategory.ten}</span> của bạn
              </h1>
              <select className="border border-gray-200 text-sm py-2 px-4 rounded-xl outline-none focus:border-red-500 cursor-pointer bg-gray-50">
                <option>Mới nhất</option>
                <option>Giá: Thấp đến Cao</option>
                <option>Giá: Cao xuống Thấp</option>
              </select>
            </div>

            {currentProducts.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
                <img src="https://cdn-icons-png.flaticon.com/512/7486/7486754.png" alt="No results" className="w-32 h-32 mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-bold text-gray-800">Chưa có sản phẩm nào trong danh mục này!</h3>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                  {currentProducts.map((item) => (
                    <div key={item.id} className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:shadow-red-500/10 hover:-translate-y-1 transition-all duration-300 border border-gray-100 flex flex-col group">
                      <Link href={`/san-pham/${item.slug}`} className="h-64 bg-gray-50 relative flex items-center justify-center p-4 overflow-hidden">
                        <img src={item.hinh_chinh || '/images/no-image.jpg'} alt={item.ten_san_pham} className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500" />
                      </Link>
                      <div className="p-5 flex flex-col flex-grow bg-white z-10">
                        <span className="text-xs text-gray-500 mb-1">SKU: {item.sku}</span>
                        <Link href={`/san-pham/${item.slug}`} className="font-bold text-gray-900 text-base mb-4 group-hover:text-red-600 line-clamp-2 transition-colors">{item.ten_san_pham}</Link>
                        <div className="mt-auto flex justify-between items-end">
                          <div>
                            <div className="text-red-600 font-bold text-lg mb-1">{item.gia?.toLocaleString('vi-VN')}₫</div>
                            <div className="flex text-yellow-400 text-xs gap-0.5"><Star className="w-3 h-3 fill-current"/><Star className="w-3 h-3 fill-current"/><Star className="w-3 h-3 fill-current"/><Star className="w-3 h-3 fill-current"/><Star className="w-3 h-3 fill-current"/></div>
                          </div>
                          <button className="bg-red-50 text-red-600 w-10 h-10 rounded-full flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-colors duration-300">
                            <ShoppingCart className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Phân trang */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-8">
                    {currentPage > 1 && (
                      <Link href={`/danh-muc/${slug}?page=${currentPage - 1}`} className="w-10 h-10 flex items-center justify-center rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-red-600 transition"><ChevronLeft className="w-5 h-5" /></Link>
                    )}
                    {Array.from({ length: totalPages }).map((_, index) => {
                      const pageNum = index + 1;
                      return (
                        <Link key={pageNum} href={`/danh-muc/${slug}?page=${pageNum}`} className={`w-10 h-10 flex items-center justify-center rounded-xl font-bold transition shadow-sm ${currentPage === pageNum ? 'bg-red-600 text-white border-transparent' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                          {pageNum}
                        </Link>
                      );
                    })}
                    {currentPage < totalPages && (
                      <Link href={`/danh-muc/${slug}?page=${currentPage + 1}`} className="w-10 h-10 flex items-center justify-center rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-red-600 transition"><ChevronRight className="w-5 h-5" /></Link>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}