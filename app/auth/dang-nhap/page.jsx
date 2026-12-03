"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, KeyRound, ShieldQuestion, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await fetch('http://localhost:4000/users');
      const users = await res.json();

      // LOGIC MỚI: KIỂM TRA TÀI KHOẢN (Bao gồm ngoại lệ cho tài khoản Test)
      const user = users.find(u => {
        // 1. Nếu không khớp email thì bỏ qua luôn
        if (u.email !== username) return false;
        
        // 2. Bypass (Vượt rào) cho tài khoản Admin mẫu để dễ test
        if (u.email === 'admin@musicstore.com' && password === '123456admin') return true;
        
        // 3. Bypass cho tài khoản User mẫu để dễ test
        if (u.email === 'minhanh@gmail.com' && password === '123') return true;
        
        // 4. Đối với tài khoản bình thường tự đăng ký, so sánh mật khẩu khớp
        return u.mat_khau === password;
      });

      if (user && ['locked', 'blocked', 'inactive', 'banned', 'đã khóa', 'bị khóa'].includes(String(user.trang_thai || '').toLowerCase())) {
        setError('Tài khoản của bạn hiện đang bị khóa. Vui lòng liên hệ cửa hàng để được hỗ trợ.');
        return;
      }

      if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        alert(`Đăng nhập thành công! Xin chào ${user.ho_ten}`);
        
        if (user.vai_tro === 1) {
          router.push('/admin/san-pham');
        } else {
          router.push('/');
        }
      } else {
        setError('Tên đăng nhập hoặc mật khẩu không chính xác!');
      }
    } catch (err) {
      setError('Lỗi kết nối đến máy chủ. Vui lòng thử lại sau!');
    }
  };

  return (
    <main className="flex h-screen w-full bg-white overflow-hidden">
      
      {/* CỘT TRÁI: HÌNH ẢNH BRANDING TRÀN VIỀN */}
      <div className="w-1/2 bg-zinc-900 text-white p-12 lg:p-20 hidden md:flex flex-col justify-between relative">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-40"></div>
        
        <div className="relative z-10">
          <Link href="/" className="text-4xl font-extrabold uppercase tracking-tight block hover:scale-105 transition transform origin-left w-max">
            <span className="text-red-600">MUSIC</span>STORE
          </Link>
        </div>

        <div className="relative z-10">
          <h1 className="text-4xl lg:text-5xl font-bold mb-6 leading-tight drop-shadow-lg">
            Âm nhạc là tiếng vọng của cảm xúc.
          </h1>
          <p className="text-gray-300 text-lg mb-10 max-w-md drop-shadow">
            Đăng nhập để trải nghiệm mua sắm nhạc cụ tuyệt vời nhất cùng hàng ngàn ưu đãi dành riêng cho bạn.
          </p>
          <div className="text-sm text-gray-400">
            © 2026 MusicStore. All Rights Reserved.
          </div>
        </div>
      </div>

      {/* CỘT PHẢI: FORM ĐĂNG NHẬP */}
      <div className="w-full md:w-1/2 h-full flex overflow-y-auto bg-white">
        <div className="w-full max-w-md m-auto p-8 sm:p-10 py-12">
          
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Xin chào!</h2>
          <p className="text-gray-500 mb-8">Vui lòng đăng nhập vào tài khoản của bạn</p>

          <form className="space-y-6" onSubmit={handleLogin}>
            
            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl text-sm font-medium text-center shadow-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email đăng nhập</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input 
                  type="text" 
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nhập email của bạn..." 
                  className="w-full pl-12 pr-5 py-4 rounded-xl border border-gray-200 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition bg-gray-50 focus:bg-white text-sm" 
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mật khẩu</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <KeyRound className="h-5 w-5 text-gray-400" />
                </div>
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu..." 
                  className="w-full pl-12 pr-5 py-4 rounded-xl border border-gray-200 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition bg-gray-50 focus:bg-white text-sm" 
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl transition shadow-lg shadow-red-200 uppercase tracking-wide mt-2 text-lg flex items-center justify-center gap-2 group"
            >
              Đăng nhập <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="mt-8 flex flex-col items-center gap-5">
            <Link href="/auth/quen-mat-khau" className="text-gray-500 hover:text-red-600 font-medium transition flex items-center gap-2">
              <ShieldQuestion className="h-5 w-5" /> Quên mật khẩu? <span className="underline">Nhấn vào đây để khôi phục</span>
            </Link>

            <div className="w-full border-t border-gray-100 my-2"></div>

            <p className="text-center text-gray-600">
              Chưa có tài khoản? <Link href="/auth/dang-ky" className="text-red-600 font-bold hover:underline ml-1">Đăng ký ngay</Link>
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-100">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 text-center">Tài khoản có sẵn trong DB</h4>
            <div className="bg-gray-50 p-4 rounded-xl text-xs text-gray-600 space-y-3">
              <div className="flex flex-col xl:flex-row justify-between xl:items-center pb-3 border-b border-gray-200 gap-1">
                <span className="font-bold text-red-600">Admin (Trang quản trị):</span> 
                <strong className="text-gray-900">admin@musicstore.com</strong>
              </div>
              <div className="flex flex-col xl:flex-row justify-between xl:items-center gap-1">
                <span className="font-bold text-blue-600">Khách (Trang chủ):</span> 
                <strong className="text-gray-900">minhanh@gmail.com</strong>
              </div>
              <p className="text-center text-red-500 mt-2 italic">(Mật khẩu của admin: 123456admin, của khách: 123)</p>
            </div>
          </div>

        </div>
      </div>
      
    </main>
  );
}