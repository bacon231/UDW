import Link from 'next/link';
import { ShoppingCart, Star, Filter, ChevronLeft, ChevronRight, Search } from 'lucide-react';

// Hàm tiện ích: Bỏ dấu tiếng Việt để tìm kiếm thuận tiện hơn.
const removeAccents = (str) => {
  return str ? String(str).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() : '';
};

export default async function ProductsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const searchKeyword = resolvedSearchParams.search || '';
  const selectedCategory = resolvedSearchParams.category || '';
  const selectedBrand = resolvedSearchParams.brand || '';
  const minPrice = resolvedSearchParams.minPrice || '';
  const maxPrice = resolvedSearchParams.maxPrice || '';
  const sort = resolvedSearchParams.sort || 'newest';
  const requestedPage = Math.max(1, Number(resolvedSearchParams.page) || 1);
  const itemsPerPage = 9;

  const [resCategories, resBrands, resProducts] = await Promise.all([
    fetch('http://localhost:4000/danh_muc_san_pham', { cache: 'no-store' }),
    fetch('http://localhost:4000/thuong_hieu', { cache: 'no-store' }),
    fetch('http://localhost:4000/san_pham', { cache: 'no-store' }),
  ]);
  const categories = await resCategories.json();
  const brands = await resBrands.json();
  const allProducts = await resProducts.json();

  // Chỉ hiển thị sản phẩm đang bán.
  let activeProducts = allProducts.filter((p) => p.trang_thai === 'hien');

  // Tìm theo tên hoặc SKU, không phân biệt dấu tiếng Việt.
  if (searchKeyword.trim()) {
    const searchStr = removeAccents(searchKeyword.trim());
    activeProducts = activeProducts.filter((p) =>
      removeAccents(p.ten_san_pham).includes(searchStr) ||
      removeAccents(p.sku).includes(searchStr)
    );
  }

  // Lọc theo danh mục, thương hiệu và khoảng giá.
  if (selectedCategory) {
    activeProducts = activeProducts.filter((p) => String(p.id_danh_muc) === String(selectedCategory));
  }
  if (selectedBrand) {
    activeProducts = activeProducts.filter((p) => String(p.id_thuong_hieu) === String(selectedBrand));
  }
  if (minPrice !== '' && Number.isFinite(Number(minPrice))) {
    activeProducts = activeProducts.filter((p) => Number(p.gia) >= Number(minPrice));
  }
  if (maxPrice !== '' && Number.isFinite(Number(maxPrice))) {
    activeProducts = activeProducts.filter((p) => Number(p.gia) <= Number(maxPrice));
  }

  // Sắp xếp trên danh sách đã lọc.
  activeProducts = [...activeProducts];
  if (sort === 'price-asc') activeProducts.sort((a, b) => Number(a.gia) - Number(b.gia));
  else if (sort === 'price-desc') activeProducts.sort((a, b) => Number(b.gia) - Number(a.gia));
  else if (sort === 'name-asc') activeProducts.sort((a, b) => String(a.ten_san_pham).localeCompare(String(b.ten_san_pham), 'vi'));
  else activeProducts.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());

  const totalProducts = activeProducts.length;
  const totalPages = Math.ceil(totalProducts / itemsPerPage);
  const currentPage = totalPages ? Math.min(requestedPage, totalPages) : 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentProducts = activeProducts.slice(startIndex, startIndex + itemsPerPage);

  const queryForPage = (pageNum) => {
    const params = new URLSearchParams();
    if (searchKeyword) params.set('search', searchKeyword);
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedBrand) params.set('brand', selectedBrand);
    if (minPrice !== '') params.set('minPrice', minPrice);
    if (maxPrice !== '') params.set('maxPrice', maxPrice);
    if (sort) params.set('sort', sort);
    params.set('page', String(pageNum));
    return `/san-pham?${params.toString()}`;
  };

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4">
        {(searchKeyword || selectedCategory || selectedBrand || minPrice !== '' || maxPrice !== '') && (
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">
              {searchKeyword ? <>Kết quả tìm kiếm cho: <span className="text-red-600">&quot;{searchKeyword}&quot;</span></> : 'Sản phẩm theo lựa chọn của bạn'}
            </h1>
            <p className="text-gray-500 mt-1">Tìm thấy {totalProducts} sản phẩm phù hợp.</p>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          {/* CỘT TRÁI: DANH MỤC VÀ BỘ LỌC */}
          <aside className="w-full lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-28 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Filter className="w-5 h-5 text-red-600" /> Danh mục
              </h3>
              <ul className="space-y-3 mb-6">
                <li><Link href="/san-pham" className="text-sm font-medium text-gray-600 hover:text-red-600 transition">Tất cả sản phẩm</Link></li>
                {categories.map((cat) => (
                  <li key={cat.id}><Link href={`/danh-muc/${cat.slug}`} className="text-sm text-gray-600 hover:text-red-600 transition font-medium">{cat.ten}</Link></li>
                ))}
              </ul>
              <div className="border-t border-gray-100 pt-5">
                <h3 className="font-bold text-gray-900 mb-4">Lọc sản phẩm</h3>
                <form action="/san-pham" method="get" className="space-y-4">
                  {searchKeyword && <input type="hidden" name="search" value={searchKeyword} />}
                  <div>
                    <label htmlFor="category" className="block text-sm text-gray-600 mb-1">Loại nhạc cụ</label>
                    <select id="category" name="category" defaultValue={selectedCategory} className="w-full border border-gray-200 rounded-xl p-2.5 text-sm bg-white focus:border-red-500 outline-none">
                      <option value="">Tất cả danh mục</option>
                      {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.ten}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="brand" className="block text-sm text-gray-600 mb-1">Thương hiệu</label>
                    <select id="brand" name="brand" defaultValue={selectedBrand} className="w-full border border-gray-200 rounded-xl p-2.5 text-sm bg-white focus:border-red-500 outline-none">
                      <option value="">Tất cả thương hiệu</option>
                      {brands.filter((brand) => brand.trang_thai === 1 || brand.trang_thai === '1').map((brand) => <option key={brand.id} value={brand.id}>{brand.ten}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Khoảng giá (₫)</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input aria-label="Giá thấp nhất" type="number" min="0" name="minPrice" placeholder="Từ" defaultValue={minPrice} className="min-w-0 w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:border-red-500" />
                      <input aria-label="Giá cao nhất" type="number" min="0" name="maxPrice" placeholder="Đến" defaultValue={maxPrice} className="min-w-0 w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:border-red-500" />
                    </div>
                  </div>
                  <input type="hidden" name="sort" value={sort} />
                  <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl py-2.5 text-sm transition">Áp dụng bộ lọc</button>
                  <Link href="/san-pham" className="block text-center text-sm text-gray-500 hover:text-red-600">Xóa bộ lọc</Link>
                </form>
              </div>
            </div>
          </aside>

          {/* CỘT PHẢI: LƯỚI SẢN PHẨM */}
          <div className="flex-1 min-w-0">
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
              <h1 className="text-xl font-bold text-gray-900">Lựa chọn sản phẩm của bạn <span className="text-sm font-normal text-gray-500">({totalProducts})</span></h1>
              <form action="/san-pham" method="get" className="flex items-center gap-2">
                {searchKeyword && <input type="hidden" name="search" value={searchKeyword} />}
                {selectedCategory && <input type="hidden" name="category" value={selectedCategory} />}
                {selectedBrand && <input type="hidden" name="brand" value={selectedBrand} />}
                {minPrice !== '' && <input type="hidden" name="minPrice" value={minPrice} />}
                {maxPrice !== '' && <input type="hidden" name="maxPrice" value={maxPrice} />}
                <label htmlFor="sort" className="text-sm text-gray-500 whitespace-nowrap">Sắp xếp:</label>
                <select id="sort" name="sort" defaultValue={sort} className="border border-gray-200 text-sm py-2 px-3 rounded-xl outline-none focus:border-red-500 cursor-pointer bg-gray-50" >
                  <option value="newest">Mới nhất</option>
                  <option value="price-asc">Giá: Thấp đến Cao</option>
                  <option value="price-desc">Giá: Cao xuống Thấp</option>
                  <option value="name-asc">Tên: A đến Z</option>
                </select>
                <button type="submit" className="bg-gray-900 text-white text-sm px-3 py-2 rounded-xl hover:bg-red-600 transition">Lọc</button>
              </form>
            </div>

            {currentProducts.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
                <Search className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <h3 className="text-xl font-bold text-gray-800">Không tìm thấy sản phẩm nào!</h3>
                <p className="text-gray-500 mt-2">Hãy thử thay đổi từ khóa hoặc điều kiện lọc.</p>
                <Link href="/san-pham" className="inline-block mt-5 bg-red-600 text-white rounded-xl px-5 py-2.5 font-semibold hover:bg-red-700 transition">Xem tất cả sản phẩm</Link>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                  {currentProducts.map((item) => (
                    <div key={item.id} className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:shadow-red-500/10 hover:-translate-y-1 transition-all duration-300 border border-gray-100 flex flex-col group">
                      <Link href={`/san-pham/${item.slug}`} className="h-48 sm:h-64 bg-gray-50 relative flex items-center justify-center p-4 overflow-hidden">
                        <img src={item.hinh_chinh || '/images/no-image.jpg'} alt={item.ten_san_pham} className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500" />
                      </Link>
                      <div className="p-4 sm:p-5 flex flex-col flex-grow bg-white z-10">
                        <span className="text-xs text-gray-500 mb-1">SKU: {item.sku}</span>
                        <Link href={`/san-pham/${item.slug}`} className="font-bold text-gray-900 text-base mb-4 group-hover:text-red-600 line-clamp-2 transition-colors">{item.ten_san_pham}</Link>
                        <div className="mt-auto flex justify-between items-end gap-2">
                          <div>
                            <div className="text-red-600 font-bold text-lg mb-1">{Number(item.gia || 0).toLocaleString('vi-VN')}₫</div>
                            <div className="flex text-yellow-400 text-xs gap-0.5" aria-label="Đánh giá 5 trên 5"><Star className="w-3 h-3 fill-current"/><Star className="w-3 h-3 fill-current"/><Star className="w-3 h-3 fill-current"/><Star className="w-3 h-3 fill-current"/><Star className="w-3 h-3 fill-current"/></div>
                          </div>
                          <Link href={`/san-pham/${item.slug}`} aria-label={`Xem ${item.ten_san_pham}`} className="bg-red-50 text-red-600 w-10 h-10 rounded-full flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-colors duration-300"><ShoppingCart className="w-4 h-4" /></Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {totalPages > 1 && (
                  <nav aria-label="Phân trang sản phẩm" className="flex flex-wrap justify-center items-center gap-2 mt-8">
                    {currentPage > 1 && <Link href={queryForPage(currentPage - 1)} aria-label="Trang trước" className="w-10 h-10 flex items-center justify-center rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-red-600 transition"><ChevronLeft className="w-5 h-5" /></Link>}
                    {Array.from({ length: totalPages }).map((_, index) => {
                      const pageNum = index + 1;
                      return <Link key={pageNum} href={queryForPage(pageNum)} aria-current={currentPage === pageNum ? 'page' : undefined} className={`w-10 h-10 flex items-center justify-center rounded-xl font-bold transition shadow-sm ${currentPage === pageNum ? 'bg-red-600 text-white border-transparent' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>{pageNum}</Link>;
                    })}
                    {currentPage < totalPages && <Link href={queryForPage(currentPage + 1)} aria-label="Trang sau" className="w-10 h-10 flex items-center justify-center rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-red-600 transition"><ChevronRight className="w-5 h-5" /></Link>}
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
