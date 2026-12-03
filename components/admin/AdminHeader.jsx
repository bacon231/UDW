"use client";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Store, User, LogOut } from 'lucide-react';

export default function AdminHeader() {
  const router = useRouter();
  const [adminUser, setAdminUser] = useState(null);

  // Kéo dữ liệu người dùng từ bộ nhớ
  useEffect(() => {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      setAdminUser(JSON.parse(userStr));
    }
  }, []);

  // Hàm Đăng xuất của Admin
  const handleLogout = () => {
    if(confirm("Xác nhận đăng xuất khỏi hệ thống quản trị?")) {
      localStorage.removeItem('currentUser');
      router.push('/auth/dang-nhap');
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 shadow-sm sticky top-0 z-50">
      
      {/* LOGO GÓC TRÁI */}
      <div className="font-black text-xl text-gray-800 tracking-tight">
        ADMIN <span className="text-red-600">PANEL</span>
      </div>

      {/* CỤM CHỨC NĂNG GÓC PHẢI */}
      <div className="flex items-center gap-6">
        
        {/* NÚT QUAY VỀ TRANG CỬA HÀNG (USER) */}
        <Link 
          href="/" 
          target="_blank" // Mở ra tab mới để không mất dữ liệu trang Admin
          className="flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-red-600 hover:bg-red-50 transition bg-gray-100 px-4 py-2 rounded-xl"
        >
          <Store className="w-4 h-4" /> Xem cửa hàng
        </Link>

        {/* THÔNG TIN ADMIN ĐANG ĐĂNG NHẬP */}
        <div className="flex items-center gap-4 border-l border-gray-200 pl-6 relative group cursor-pointer">
          <div className="text-right hidden md:block">
            <p className="text-sm font-bold text-gray-900">
              {adminUser ? adminUser.ho_ten : 'Đang tải...'}
            </p>
            <p className="text-[11px] text-green-600 font-bold uppercase tracking-wider">Đang hoạt động</p>
          </div>
          
          <div className="w-10 h-10 bg-red-100 text-red-600 rounded-full flex items-center justify-center border-2 border-red-200">
            <User className="w-5 h-5" />
          </div>

          {/* Menu xổ xuống của Admin */}
          <div className="absolute top-full right-0 mt-2 bg-white text-gray-800 w-48 rounded-xl shadow-xl border border-gray-100 overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 origin-top-right">
            <button 
              onClick={handleLogout} 
              className="w-full px-4 py-3 text-left flex items-center gap-2 text-sm font-bold text-red-600 hover:bg-red-50 transition"
            >
              <LogOut className="w-4 h-4" /> Đăng xuất hệ thống
            </button>
          </div>
        </div>

      </div>
    </header>
  );
}