"use client";
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { Search, ShoppingCart, User, Menu, LogOut, LayoutDashboard, FileText } from 'lucide-react';

// Hàm bỏ dấu Tiếng Việt cho thanh tìm kiếm
const removeAccents = (str) => {
  return str ? str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() : '';
};

export default function UserHeader() {
  const router = useRouter();
  const pathname = usePathname(); // Lắng nghe sự thay đổi trang để cập nhật Header

  // --- STATE CHO TÌM KIẾM ---
  const [mobileOpen, setMobileOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [allProducts, setAllProducts] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const wrapperRef = useRef(null);

  // --- STATE CHO TÀI KHOẢN ---
  const [currentUser, setCurrentUser] = useState(null);

  // Lấy dữ liệu sản phẩm VÀ Kiểm tra đăng nhập khi Load trang
  useEffect(() => {
    // 1. Kéo dữ liệu sản phẩm cho thanh search
    fetch('http://localhost:4000/san_pham')
      .then(res => res.json())
      .then(data => setAllProducts(data.filter(p => p.trang_thai === 'hien')))
      .catch(() => setAllProducts([]));

    // 2. Kiểm tra xem ai đang đăng nhập
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    } else {
      setCurrentUser(null);
    }
  }, [pathname]); // Mỗi lần chuyển trang sẽ tự kiểm tra lại tài khoản

  // --- LOGIC TÌM KIẾM ---
  const handleType = (e) => {
    const text = e.target.value;
    setKeyword(text);
    if (text.trim().length > 0) {
      const searchStr = removeAccents(text);
      const filtered = allProducts.filter(p => removeAccents(p.ten_san_pham).includes(searchStr));
      setSuggestions(filtered.slice(0, 5));
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (keyword.trim()) {
      setShowSuggestions(false);
      router.push(`/san-pham?search=${encodeURIComponent(keyword)}`);
    }
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) setShowSuggestions(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- LOGIC ĐĂNG XUẤT ---
  const handleLogout = () => {
    if(confirm("Bạn có chắc chắn muốn đăng xuất?")) {
      localStorage.removeItem('currentUser'); // Xóa thông tin bộ nhớ
      setCurrentUser(null);
      router.push('/auth/dang-nhap'); // Đẩy về trang đăng nhập
    }
  };

  return (
    <header className="music-header bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-20 flex items-center justify-between gap-8">
        
        {/* LOGO */}
        <Link href="/" className="text-2xl font-black tracking-wider uppercase flex-shrink-0">
          <span className="text-red-600">MUSIC</span>STORE
        </Link>

        <nav className="mh-header-nav" aria-label="Điều hướng chính">{[['/','Trang chủ'],['/san-pham','Sản phẩm'],['/gioi-thieu','Giới thiệu'],['/tin-tuc','Tin tức'],['/lien-he','Liên hệ']].map(([href,label])=><Link key={href} href={href} className={pathname===href?'active':''}>{label}</Link>)}</nav>
        {/* THANH TÌM KIẾM */}
        <div ref={wrapperRef} className="hidden md:block flex-1 max-w-2xl relative z-50">
          <form onSubmit={handleSearch} className="relative group">
            <input type="text" value={keyword} onChange={handleType} onFocus={() => keyword.trim() && setShowSuggestions(true)} placeholder="Tìm kiếm đàn Guitar, Piano, Trống..." className="w-full bg-gray-100 text-sm px-6 py-3 rounded-full outline-none focus:bg-white focus:border-red-500 focus:shadow-md border border-transparent transition-all pr-12 text-gray-700" autoComplete="off" />
            <button type="submit" className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center bg-red-600 text-white rounded-full hover:bg-red-700 transition shadow-sm">
              <Search className="w-4 h-4" />
            </button>
          </form>

          {showSuggestions && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
              {suggestions.length > 0 ? (
                <ul>
                  {suggestions.map((item) => (
                    <li key={item.id} className="border-b border-gray-50 last:border-0">
                      <Link href={`/san-pham/${item.slug}`} onClick={() => setShowSuggestions(false)} className="flex items-center gap-4 p-3 hover:bg-red-50 transition">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center p-1">
                          <img src={item.hinh_chinh || '/images/no-image.jpg'} alt={item.ten_san_pham} className="w-full h-full object-contain mix-blend-multiply" />
                        </div>
                        <div className="flex-1">
                          <h4 className="text-sm font-bold text-gray-900 line-clamp-1 group-hover:text-red-600">{item.ten_san_pham}</h4>
                          <span className="text-xs font-bold text-red-600">{item.gia?.toLocaleString('vi-VN')}₫</span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-4 text-center text-sm text-gray-500">Không tìm thấy kết quả.</div>
              )}
            </div>
          )}
        </div>

        {/* NÚT GIỎ HÀNG VÀ TÀI KHOẢN */}
        <div className="flex items-center gap-5 md:gap-8 flex-shrink-0">
          <Link href="/gio-hang" className="relative text-gray-700 hover:text-red-600 transition flex items-center">
            <ShoppingCart className="w-6 h-6" />
            <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white shadow-sm">2</span>
          </Link>
          
          {/* LOGIC HIỂN THỊ TÀI KHOẢN */}
          {currentUser ? (
            <div className="relative group hidden md:block z-50">
              <div className="flex items-center gap-2 text-gray-700 hover:text-red-600 transition font-medium cursor-pointer py-2">
                <User className="w-6 h-6" />
                {/* Chỉ lấy tên cuối cùng cho gọn (VD: Nguyễn Minh Anh -> Anh) */}
                <span className="text-sm truncate max-w-[100px]">{currentUser.ho_ten.split(' ').pop()}</span>
              </div>
              
              {/* Menu xổ xuống */}
              <div className="absolute top-full right-0 bg-white text-gray-800 w-56 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 flex flex-col border border-gray-100 overflow-hidden transform origin-top-right group-hover:translate-y-0 translate-y-2">
                <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                  <p className="text-xs text-gray-500 mb-0.5">Xin chào,</p>
                  <p className="text-sm font-bold text-gray-900 truncate">{currentUser.ho_ten}</p>
                </div>
                

                {/* NẾU LÀ ADMIN (vai_tro === 1) THÌ HIỆN NÚT VÀO TRANG QUẢN TRỊ */}
                {currentUser.vai_tro === 1 && (
                  <Link href="/admin/san-pham" className="px-5 py-3 hover:bg-red-50 hover:text-red-600 transition flex items-center gap-3 font-bold text-sm text-red-600 border-b border-gray-50">
                    <LayoutDashboard className="w-4 h-4" /> Vào trang Quản trị
                  </Link>
                )}
                
                <button onClick={handleLogout} className="px-5 py-3 hover:bg-red-50 hover:text-red-600 transition flex items-center gap-3 font-medium text-sm text-left w-full text-gray-600">
                  <LogOut className="w-4 h-4 text-gray-400" /> Đăng xuất
                </button>
              </div>
            </div>
          ) : (
            <Link href="/auth/dang-nhap" className="hidden md:flex items-center gap-2 text-gray-700 hover:text-red-600 transition font-medium">
              <User className="w-6 h-6" />
              <span className="text-sm">Tài khoản</span>
            </Link>
          )}

          <button onClick={() => setMobileOpen(!mobileOpen)} aria-label="Mở menu" aria-expanded={mobileOpen} className="md:hidden text-gray-700"><Menu className="w-6 h-6" /></button>
        </div>
      </div>
      {mobileOpen && <nav className="mh-mobile-nav" aria-label="Menu điện thoại">{[['/','Trang chủ'],['/san-pham','Sản phẩm'],['/gioi-thieu','Giới thiệu'],['/tin-tuc','Tin tức'],['/lien-he','Liên hệ'],['/auth/dang-nhap','Tài khoản']].map(([href,label])=><Link key={href} href={href} onClick={()=>setMobileOpen(false)}>{label}</Link>)}</nav>}
    </header>
  );
}