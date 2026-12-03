import Link from 'next/link';
import { KeyRound, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';

export default function ResetPasswordPage() {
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
            Bảo mật tài khoản của bạn.
          </h1>
          <p className="text-gray-300 text-lg mb-10 max-w-md drop-shadow">
            Vui lòng đặt một mật khẩu mạnh và không chia sẻ cho bất kỳ ai để đảm bảo an toàn cho tài khoản.
          </p>
          <div className="text-sm text-gray-400">
            © 2026 MusicStore. All Rights Reserved.
          </div>
        </div>
      </div>

      {/* CỘT PHẢI: FORM ĐỔI MẬT KHẨU ĐÃ FIX LỖI OVERFLOW */}
      <div className="w-full md:w-1/2 flex flex-col justify-center items-center p-6 sm:p-10 lg:p-12 overflow-y-auto">
        <div className="w-full max-w-md py-6 my-auto">
          
          {/* Icon chìa khóa thu nhỏ lại 1 chút */}
          <div className="w-14 h-14 bg-red-50 text-red-600 rounded-full flex items-center justify-center mb-5">
            <KeyRound className="h-7 w-7" />
          </div>
          
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Tạo mật khẩu mới 🔑</h2>
          <p className="text-gray-500 mb-6 text-sm">
            Mã xác nhận đã được gửi đến bạn. Vui lòng điền mã và đặt lại mật khẩu mới.
          </p>

          <form className="space-y-4">
            
            {/* Mã xác nhận OTP */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mã xác nhận (OTP)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <ShieldCheck className="h-4 w-4 text-gray-400" />
                </div>
                <input 
                  type="text" 
                  placeholder="Nhập mã 6 số..." 
                  className="w-full pl-11 pr-5 py-3.5 rounded-xl border border-gray-200 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition bg-gray-50 focus:bg-white text-sm tracking-[0.2em] font-bold" 
                  maxLength="6"
                />
              </div>
            </div>

            {/* Mật khẩu mới */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu mới</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <KeyRound className="h-4 w-4 text-gray-400" />
                </div>
                <input 
                  type="password" 
                  placeholder="Tạo mật khẩu mới..." 
                  className="w-full pl-11 pr-5 py-3.5 rounded-xl border border-gray-200 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition bg-gray-50 focus:bg-white text-sm" 
                />
              </div>
            </div>

            {/* Xác nhận mật khẩu mới */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Xác nhận mật khẩu mới</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <KeyRound className="h-4 w-4 text-gray-400" />
                </div>
                <input 
                  type="password" 
                  placeholder="Nhập lại mật khẩu mới..." 
                  className="w-full pl-11 pr-5 py-3.5 rounded-xl border border-gray-200 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition bg-gray-50 focus:bg-white text-sm" 
                />
              </div>
            </div>

            <button className="w-full bg-zinc-900 hover:bg-black text-white font-bold py-3.5 rounded-xl transition shadow-lg uppercase tracking-wide mt-2 text-sm flex items-center justify-center gap-2 group">
              Cập nhật mật khẩu <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="mt-8 flex justify-center">
            <Link href="/auth/dang-nhap" className="text-gray-500 hover:text-red-600 font-medium transition flex items-center gap-2 text-sm">
              <ArrowLeft className="h-4 w-4" /> Trở về Đăng nhập
            </Link>
          </div>

        </div>
      </div>
      
    </main>
  );
}