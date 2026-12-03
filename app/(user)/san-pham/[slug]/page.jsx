"use client";
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShoppingCart, Star, ShieldCheck, Truck, ArrowLeft, CheckCircle } from 'lucide-react';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const router = useRouter();
  
  const [product, setProduct] = useState(null);
  const [brand, setBrand] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Giả lập User đang đăng nhập là Nguyễn Minh Anh (id = 2)
  const currentUserId = 2; 

  // LẤY DỮ LIỆU SẢN PHẨM TỪ DB.JSON
  useEffect(() => {
    const fetchDetail = async () => {
      try {
        // 1. Lấy sản phẩm theo Slug
        const resProd = await fetch(`http://localhost:4000/san_pham?slug=${slug}`);
        const dataProd = await resProd.json();
        
        if (dataProd.length === 0) {
          setLoading(false);
          return;
        }
        const currentProd = dataProd[0];
        setProduct(currentProd);

        // 2. Lấy thông tin Thương hiệu
        const resBrand = await fetch(`http://localhost:4000/thuong_hieu/${currentProd.id_thuong_hieu}`);
        setBrand(await resBrand.json());

        // 3. Lấy 4 sản phẩm liên quan (Cùng danh mục)
        const resRelated = await fetch(`http://localhost:4000/san_pham?id_danh_muc=${currentProd.id_danh_muc}`);
        const dataRelated = await resRelated.json();
        setRelatedProducts(dataRelated.filter(p => p.id !== currentProd.id && p.trang_thai === 'hien').slice(0, 4));

        setLoading(false);
      } catch (error) {
        console.error("Lỗi tải chi tiết:", error);
      }
    };
    fetchDetail();
  }, [slug]);

  // HÀM XỬ LÝ: THÊM VÀO GIỎ HÀNG (Gọi API)
  const handleAddToCart = async () => {
    try {
      // 1. Kiểm tra xem món này đã có trong giỏ của Minh Anh chưa
      const resCart = await fetch(`http://localhost:4000/gio_hang?id_user=${currentUserId}&id_san_pham=${product.id}`);
      const cartData = await resCart.json();
      
      if (cartData.length > 0) {
        // NẾU CÓ RỒI: Tăng số lượng lên +1 (Dùng PUT)
        const existingItem = cartData[0];
        await fetch(`http://localhost:4000/gio_hang/${existingItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...existingItem, so_luong: existingItem.so_luong + 1 })
        });
      } else {
        // NẾU CHƯA CÓ: Tạo mới trong giỏ hàng (Dùng POST)
        await fetch('http://localhost:4000/gio_hang', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id_user: currentUserId,
            id_san_pham: product.id,
            so_luong: 1,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
        });
      }
      
      alert("Đã thêm vào giỏ hàng thành công!");
      router.push('/gio-hang'); // Tự động chuyển qua trang Giỏ hàng
    } catch (error) {
      alert("Có lỗi xảy ra khi thêm vào giỏ hàng");
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center font-bold text-xl">Đang tải sản phẩm... 🎸</div>;
  if (!product) return <div className="min-h-screen flex items-center justify-center font-bold text-xl text-red-600">Sản phẩm không tồn tại!</div>;

  return (
    <div className="bg-gray-50 min-h-screen pb-20">
      
      {/* BREADCRUMB (Đường dẫn) */}
      <div className="max-w-6xl mx-auto px-4 py-4 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
          <Link href="/" className="hover:text-red-600">Trang chủ</Link>
          <span>/</span>
          <Link href="/san-pham" className="hover:text-red-600">Sản phẩm</Link>
          <span>/</span>
          <span className="text-gray-900">{product.ten_san_pham}</span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4">
        
        {/* KHUNG THÔNG TIN CHÍNH */}
        <div className="bg-white rounded-3xl p-6 lg:p-10 shadow-sm border border-gray-100 flex flex-col lg:flex-row gap-12 mb-12">
          
          {/* Cột trái: Hình ảnh */}
          <div className="w-full lg:w-1/2">
            <div className="bg-gray-50 rounded-2xl p-8 aspect-square flex items-center justify-center border border-gray-100">
              <img src={product.hinh_chinh || '/images/no-image.jpg'} alt={product.ten_san_pham} className="w-full h-full object-contain mix-blend-multiply" />
            </div>
          </div>

          {/* Cột phải: Thông tin */}
          <div className="w-full lg:w-1/2 flex flex-col">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-2">{product.ten_san_pham}</h1>
            <div className="flex items-center gap-4 text-sm mb-6">
              <span className="text-gray-500">Thương hiệu: <span className="font-bold text-red-600">{brand?.ten || 'Đang cập nhật'}</span></span>
              <span className="text-gray-300">|</span>
              <span className="text-gray-500">Mã SKU: <span className="font-medium text-gray-900">{product.sku}</span></span>
            </div>

            <div className="flex items-center gap-1 mb-6">
              <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" /><Star className="w-5 h-5 fill-yellow-400 text-yellow-400" /><Star className="w-5 h-5 fill-yellow-400 text-yellow-400" /><Star className="w-5 h-5 fill-yellow-400 text-yellow-400" /><Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
              <span className="text-gray-500 ml-2 font-medium">({product.so_lan_xem} lượt xem)</span>
            </div>

            <div className="bg-gray-50 p-6 rounded-2xl mb-8 border border-gray-100">
              <div className="text-4xl font-black text-red-600 mb-2">{product.gia.toLocaleString('vi-VN')}₫</div>
              <div className="flex items-center gap-2 text-sm font-bold text-green-600">
                <CheckCircle className="w-4 h-4" /> {product.so_luong_ton_kho > 0 ? `Còn hàng (${product.so_luong_ton_kho} sản phẩm)` : 'Tạm hết hàng'}
              </div>
            </div>

            <p className="text-gray-600 mb-8 leading-relaxed">
              {product.mo_ta_ngan}
            </p>

            <button 
              onClick={handleAddToCart}
              disabled={product.so_luong_ton_kho === 0}
              className={`w-full py-4 rounded-xl flex items-center justify-center gap-2 font-bold text-lg transition shadow-lg ${
                product.so_luong_ton_kho > 0 
                ? 'bg-red-600 hover:bg-red-700 text-white shadow-red-200 hover:-translate-y-1' 
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              <ShoppingCart className="w-6 h-6" /> 
              {product.so_luong_ton_kho > 0 ? 'THÊM VÀO GIỎ HÀNG' : 'HẾT HÀNG'}
            </button>

            <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-gray-100">
              <div className="flex items-center gap-3 text-sm text-gray-600 font-medium">
                <ShieldCheck className="w-6 h-6 text-green-600" /> Bảo hành {product.bao_hanh}
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600 font-medium">
                <Truck className="w-6 h-6 text-blue-600" /> Giao hàng toàn quốc
              </div>
            </div>
          </div>
        </div>

        {/* THÔNG SỐ CHI TIẾT */}
        <div className="bg-white rounded-3xl p-8 lg:p-12 shadow-sm border border-gray-100 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-100">Mô tả & Thông số kỹ thuật</h2>
          
          <div className="prose max-w-none text-gray-600 leading-loose mb-8">
            <p>{product.mo_ta_dai}</p>
          </div>

          <div className="bg-gray-50 rounded-2xl p-6 overflow-hidden">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-gray-200">
                <tr><th className="py-3 font-medium text-gray-500 w-1/3">Chất liệu</th><td className="py-3 font-bold text-gray-900">{product.chat_lieu || 'Đang cập nhật'}</td></tr>
                <tr><th className="py-3 font-medium text-gray-500">Màu sắc</th><td className="py-3 font-bold text-gray-900">{product.mau_sac || 'Đang cập nhật'}</td></tr>
                <tr><th className="py-3 font-medium text-gray-500">Xuất xứ</th><td className="py-3 font-bold text-gray-900">{product.xuat_xu || 'Đang cập nhật'}</td></tr>
                <tr><th className="py-3 font-medium text-gray-500">Phụ kiện đi kèm</th><td className="py-3 font-bold text-gray-900">{product.phu_kien_di_kem || 'Không có'}</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* SẢN PHẨM LIÊN QUAN */}
        {relatedProducts.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 uppercase">Sản phẩm cùng loại</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {relatedProducts.map((item) => (
                <Link href={`/san-pham/${item.slug}`} key={item.id} className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 flex flex-col group">
                  <div className="h-48 bg-gray-50 relative flex items-center justify-center p-4">
                    <img src={item.hinh_chinh || '/images/no-image.jpg'} alt={item.ten_san_pham} className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500" />
                  </div>
                  <div className="p-4 flex flex-col flex-grow">
                    <h3 className="font-bold text-gray-900 text-sm mb-2 group-hover:text-red-600 line-clamp-2">{item.ten_san_pham}</h3>
                    <div className="text-red-600 font-bold mt-auto">{item.gia?.toLocaleString('vi-VN')}₫</div>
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