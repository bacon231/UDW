import Link from 'next/link';

export default function Menu() {
  return (
    <nav className="bg-red-600 text-white font-bold text-sm shadow-md relative z-40">
      {/* Thêm justify-center để gom toàn bộ menu vào chính giữa */}
      <div className="max-w-6xl mx-auto flex items-center justify-center">
        
        {/* Tăng px-6 lên px-8 và thêm tracking-wider (giãn chữ nhẹ) để nhìn sang trọng hơn */}
        <Link href="/" className="px-8 py-4 hover:bg-red-700 transition uppercase tracking-wider">
          Trang chủ
        </Link>
        
        {/* Menu Dropdown Sản phẩm */}
        <div className="relative group">
          {/* Sửa <button> thành <Link> để nếu khách click 1 lần sẽ qua trang danh sách sản phẩm */}
          <Link href="/san-pham" className="px-8 py-4 hover:bg-red-700 transition flex items-center gap-1.5 uppercase tracking-wider outline-none cursor-pointer">
            Sản phẩm <span className="text-[10px] mt-0.5 transition-transform duration-300 group-hover:rotate-180">▼</span>
          </Link>
          
          {/* Khung menu con thả xuống (Hiệu ứng trượt từ dưới lên nhẹ nhàng) */}
          <div className="absolute left-0 top-full mt-0 w-60 bg-white text-gray-800 shadow-xl rounded-b-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 border border-gray-100 overflow-hidden transform origin-top group-hover:translate-y-0 translate-y-2">
            <Link href="/danh-muc/guitar" className="block px-6 py-3.5 hover:bg-red-50 hover:text-red-600 border-b border-gray-50 transition font-medium">Đàn Guitar</Link>
            <Link href="/danh-muc/piano" className="block px-6 py-3.5 hover:bg-red-50 hover:text-red-600 border-b border-gray-50 transition font-medium">Đàn Piano</Link>
            <Link href="/danh-muc/trong" className="block px-6 py-3.5 hover:bg-red-50 hover:text-red-600 border-b border-gray-50 transition font-medium">Trống & Bộ gõ</Link>
            <Link href="/danh-muc/violin" className="block px-6 py-3.5 hover:bg-red-50 hover:text-red-600 border-b border-gray-50 transition font-medium">Đàn Violin</Link>
            <Link href="/danh-muc/keyboard" className="block px-6 py-3.5 hover:bg-red-50 hover:text-red-600 border-b border-gray-50 transition font-medium">Đàn Keyboard</Link>
            <Link href="/danh-muc/phu-kien" className="block px-6 py-3.5 hover:bg-red-50 hover:text-red-600 transition font-medium">Phụ kiện âm nhạc</Link>
          </div>
        </div>

        <Link href="/tin-tuc" className="px-8 py-4 hover:bg-red-700 transition uppercase tracking-wider">
          Tin tức
        </Link>
        <Link href="/lien-he" className="px-8 py-4 hover:bg-red-700 transition uppercase tracking-wider">
          Liên hệ
        </Link>
      </div>
    </nav>
  );
}