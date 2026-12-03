import Link from 'next/link';
import { Mail, ArrowRight, ArrowLeft } from 'lucide-react';

export default function ForgotPasswordPage() {
  return (
    <main className="flex h-screen w-full bg-white overflow-hidden">
      
      {/* CỘT TRÁI: HÌNH ẢNH BRANDING */}
      <div className="w-1/2 bg-zinc-900 text-white p-12 lg:p-20 hidden md:flex flex-col justify-between relative">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-40 grayscale"></div>
        
        <div className="relative z-10">
          <Link href="/" className="text-4xl font-extrabold uppercase tracking-tight block hover:scale-105 transition transform origin-left w-max">
            <span className="text-red-600">MUSIC</span>STORE
          </Link>
        </div>

        <div className="relative z-10">
          <h1 className="text-4xl lg:text-5xl font-bold mb-6 leading-tight drop-shadow-lg">
            Đừng lo lắng khi quên mật khẩu.
          </h1>
          <p className="text-gray-300 text-lg mb-10 max-w-md drop-shadow">
            Chúng tôi sẽ giúp bạn lấy lại quyền truy cập vào tài khoản của mình một cách nhanh chóng và an toàn.
          </p>
          <div className="text-sm text-gray-400">
            © 2026 MusicStore. All Rights Reserved.
          </div>
        </div>
      </div>

      {/* CỘT PHẢI: FORM QUÊN MẬT KHẨU */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-24 overflow-y-auto">
        <div className="w-full max-w-md">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mb-6">
            <Mail className="h-8 w-8" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Quên mật khẩu? 🔒</h2>
          <p className="text-gray-500 mb-10">
            Vui lòng nhập địa chỉ email hoặc số điện thoại đã đăng ký. Chúng tôi sẽ gửi cho bạn một mã xác nhận để đặt lại mật khẩu.
          </p>

          <form className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email hoặc Số điện thoại của bạn</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input 
                  type="text" 
                  placeholder="Nhập email hoặc SĐT..." 
                  className="w-full pl-12 pr-5 py-4 rounded-xl border border-gray-200 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition bg-gray-50 focus:bg-white text-sm" 
                />
              </div>
            </div>

            {/* Bấm nút này thường sẽ chuyển hướng sang trang Nhập mật khẩu mới */}
            <Link href="/auth/doi-mat-khau" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl transition shadow-lg uppercase tracking-wide mt-2 text-base flex items-center justify-center gap-2 group block text-center">
              Gửi mã xác nhận <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </form>

          <div className="mt-10 flex justify-center">
            <Link href="/auth/dang-nhap" className="text-gray-500 hover:text-red-600 font-medium transition flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" /> Quay lại trang Đăng nhập
            </Link>
          </div>

        </div>
      </div>
      
    </main>
  );
}