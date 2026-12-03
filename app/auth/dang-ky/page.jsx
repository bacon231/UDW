"use client"; // Bắt buộc phải có để dùng các hiệu ứng và State trong Next.js

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { User, Mail, KeyRound, Phone, ShieldCheck, ArrowRight, RefreshCw } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();

  // State lưu trữ dữ liệu người dùng nhập
  const [formData, setFormData] = useState({
    ho_ten: '',
    email: '',
    dien_thoai: '',
    mat_khau: '',
    xac_nhan_mat_khau: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // State lưu trữ mã Captcha hiện tại và nội dung người dùng nhập
  const [captchaText, setCaptchaText] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');

  // Hàm tạo mã ngẫu nhiên
  const generateCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let newCaptcha = '';
    for (let i = 0; i < 5; i++) {
      newCaptcha += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaText(newCaptcha);
    setCaptchaInput('');
  };

  // Tự động tạo mã khi trang vừa load xong
  useEffect(() => {
    generateCaptcha();
  }, []);

  // Cập nhật state khi gõ phím
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Hàm xử lý khi bấm Đăng ký
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // 1. Kiểm tra Mật khẩu nhập lại
    if (formData.mat_khau !== formData.xac_nhan_mat_khau) {
      setError('Mật khẩu nhập lại không khớp!');
      return;
    }

    // 2. Kiểm tra Captcha
    if (captchaInput !== captchaText) {
      setError('Mã Captcha nhập sai! Vui lòng thử lại.');
      generateCaptcha(); 
      return;
    }

    setLoading(true);

    try {
      // 3. Kiểm tra trùng Email trong db.json
      const checkRes = await fetch(`http://localhost:4000/users?email=${formData.email}`);
      const existingUsers = await checkRes.json();

      if (existingUsers.length > 0) {
        setError('Email này đã được đăng ký. Vui lòng dùng email khác!');
        setLoading(false);
        return;
      }

      // 4. Đẩy dữ liệu vào DB
      const newUser = {
        ho_ten: formData.ho_ten,
        email: formData.email,
        dien_thoai: formData.dien_thoai,
        mat_khau: formData.mat_khau,
        vai_tro: 0, // 0 = Khách hàng
        trang_thai: "active",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const res = await fetch('http://localhost:4000/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });

      if (res.ok) {
        alert('Đăng ký tài khoản thành công! Vui lòng đăng nhập.');
        router.push('/auth/dang-nhap');
      } else {
        setError('Lỗi khi lưu dữ liệu vào hệ thống!');
      }
    } catch (err) {
      setError('Lỗi kết nối đến máy chủ. Hãy đảm bảo db.json đang chạy!');
    } finally {
      setLoading(false);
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
            Bắt đầu hành trình âm nhạc của bạn.
          </h1>
          <p className="text-gray-300 text-lg mb-10 max-w-md drop-shadow">
            Tạo tài khoản ngay hôm nay để nhận được những ưu đãi độc quyền và theo dõi đơn hàng dễ dàng hơn.
          </p>
          <div className="text-sm text-gray-400">
            © 2026 MusicStore. All Rights Reserved.
          </div>
        </div>
      </div>

      {/* CỘT PHẢI: FORM ĐĂNG KÝ */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-10 lg:p-16 overflow-y-auto custom-scrollbar">
        <div className="w-full max-w-lg my-auto">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Tạo tài khoản mới ✨</h2>
          <p className="text-gray-500 mb-8">Điền đầy đủ thông tin bên dưới để đăng ký</p>

          <form className="space-y-4" onSubmit={handleSubmit}>
            
            {/* Box báo lỗi (sẽ hiện ra nếu có lỗi) */}
            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl text-sm font-medium text-center shadow-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Họ và Tên *</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-gray-400" />
                </div>
                <input 
                  required 
                  name="ho_ten"
                  value={formData.ho_ten}
                  onChange={handleChange}
                  type="text" 
                  placeholder="VD: Nguyễn Văn A" 
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition bg-gray-50 focus:bg-white text-sm" 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ Email *</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-gray-400" />
                  </div>
                  <input 
                    required 
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    type="email" 
                    placeholder="Nhập email..." 
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition bg-gray-50 focus:bg-white text-sm" 
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại *</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Phone className="h-4 w-4 text-gray-400" />
                  </div>
                  <input 
                    required 
                    name="dien_thoai"
                    value={formData.dien_thoai}
                    onChange={handleChange}
                    type="tel" 
                    placeholder="Nhập SĐT..." 
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition bg-gray-50 focus:bg-white text-sm" 
                  />
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu *</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <KeyRound className="h-4 w-4 text-gray-400" />
                  </div>
                  <input 
                    required 
                    name="mat_khau"
                    value={formData.mat_khau}
                    onChange={handleChange}
                    minLength={6}
                    type="password" 
                    placeholder="Tạo mật khẩu..." 
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition bg-gray-50 focus:bg-white text-sm" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nhập lại mật khẩu *</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <KeyRound className="h-4 w-4 text-gray-400" />
                  </div>
                  <input 
                    required 
                    name="xac_nhan_mat_khau"
                    value={formData.xac_nhan_mat_khau}
                    onChange={handleChange}
                    minLength={6}
                    type="password" 
                    placeholder="Xác nhận mật khẩu..." 
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition bg-gray-50 focus:bg-white text-sm" 
                  />
                </div>
              </div>
            </div>

            {/* Hàng 4: Mã Captcha động */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mã xác nhận Captcha *</label>
              <div className="flex gap-3 h-12">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <ShieldCheck className="h-4 w-4 text-gray-400" />
                  </div>
                  <input 
                    required 
                    type="text" 
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    placeholder="Nhập mã bên cạnh..." 
                    className="w-full h-full pl-11 pr-4 rounded-xl border border-gray-200 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition bg-gray-50 focus:bg-white text-sm" 
                  />
                </div>
                
                {/* Khung hiển thị Captcha */}
                <div className="w-28 bg-gray-200 rounded-xl flex items-center justify-center font-extrabold text-gray-700 tracking-[0.2em] italic select-none text-lg line-through decoration-gray-400" style={{ backgroundImage: 'radial-gradient(#d1d5db 1px, transparent 1px)', backgroundSize: '6px 6px' }}>
                  {captchaText}
                </div>

                {/* Nút Refresh mã */}
                <button 
                  type="button" 
                  onClick={generateCaptcha} 
                  className="w-12 h-12 flex items-center justify-center bg-gray-100 hover:bg-red-50 text-gray-500 hover:text-red-600 rounded-xl transition border border-gray-200 hover:border-red-200"
                  title="Đổi mã khác"
                >
                  <RefreshCw className="h-5 w-5" />
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className={`w-full text-white font-bold py-3.5 rounded-xl transition shadow-lg uppercase tracking-wide mt-6 text-sm flex items-center justify-center gap-2 group ${
                loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-zinc-900 hover:bg-black'
              }`}
            >
              {loading ? 'Đang xử lý...' : 'Tạo tài khoản'} 
              {!loading && <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>

          <div className="mt-8 flex flex-col items-center gap-4">
            <div className="w-full border-t border-gray-100"></div>
            <p className="text-center text-sm text-gray-600">
              Đã có tài khoản? <Link href="/auth/dang-nhap" className="text-red-600 font-bold hover:underline ml-1">Đăng nhập tại đây</Link>
            </p>
          </div>

        </div>
      </div>
      
    </main>
  );
}