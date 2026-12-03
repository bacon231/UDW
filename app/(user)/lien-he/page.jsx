"use client";

import Link from 'next/link';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';

export default function ContactPage() {
  
  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Cảm ơn bạn! Lời nhắn của bạn đã được gửi đến MusicStore. Chúng tôi sẽ phản hồi sớm nhất.");
  };

  return (
    <main className="bg-gray-50 pb-16 pt-6 min-h-screen">
      <div className="w-[1200px] max-w-[94%] mx-auto">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-8">
          <Link href="/" className="hover:text-red-600 transition">Trang chủ</Link>
          <span>/</span>
          <span className="text-gray-900 font-medium">Liên hệ</span>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden mb-10">
          <div className="flex flex-col lg:flex-row">
            
            {/* Cột trái: Thông tin liên hệ */}
            <div className="w-full lg:w-5/12 bg-zinc-900 text-white p-10 lg:p-14 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-red-600 rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/3"></div>
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-600 rounded-full blur-3xl opacity-20 translate-y-1/2 -translate-x-1/3"></div>
              
              <div className="relative z-10">
                <h2 className="text-3xl font-bold mb-2">Thông tin liên hệ</h2>
                <p className="text-gray-400 mb-10 text-sm leading-relaxed">
                  Bạn có câu hỏi về sản phẩm, cần tư vấn chọn nhạc cụ hay cần hỗ trợ bảo hành? Hãy liên hệ ngay với MusicStore nhé!
                </p>

                <div className="space-y-8">
                  <div className="flex items-start gap-4">
                    <div className="bg-white/10 p-3 rounded-full text-red-500">
                      <MapPin className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg mb-1">Địa chỉ cửa hàng</h4>
                      <p className="text-gray-300 text-sm leading-relaxed">
                        Đình Hòa Thạnh, Quận Tân Phú, TP. Hồ Chí Minh
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="bg-white/10 p-3 rounded-full text-red-500">
                      <Phone className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg mb-1">Điện thoại</h4>
                      <p className="text-gray-300 text-sm">0123 456 789 (Hỗ trợ 24/7)</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="bg-white/10 p-3 rounded-full text-red-500">
                      <Mail className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg mb-1">Email</h4>
                      <p className="text-gray-300 text-sm">musicstore@gmail.com</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="bg-white/10 p-3 rounded-full text-red-500">
                      <Clock className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg mb-1">Giờ mở cửa</h4>
                      <p className="text-gray-300 text-sm">Thứ 2 - Chủ Nhật: 08:00 - 21:00</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Cột phải: Form gửi tin nhắn */}
            <div className="w-full lg:w-7/12 p-10 lg:p-14">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Gửi lời nhắn cho chúng tôi</h2>
              <p className="text-gray-500 mb-8 text-sm">Vui lòng điền thông tin bên dưới, chúng tôi sẽ phản hồi sớm nhất có thể.</p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Họ và tên *</label>
                    <input required type="text" placeholder="Nhập họ tên của bạn" className="w-full px-5 py-3.5 rounded-xl border border-gray-200 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition bg-gray-50 focus:bg-white text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Số điện thoại *</label>
                    <input required type="tel" placeholder="Nhập số điện thoại" className="w-full px-5 py-3.5 rounded-xl border border-gray-200 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition bg-gray-50 focus:bg-white text-sm" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Địa chỉ Email *</label>
                  <input required type="email" placeholder="Nhập email của bạn" className="w-full px-5 py-3.5 rounded-xl border border-gray-200 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition bg-gray-50 focus:bg-white text-sm" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nội dung lời nhắn *</label>
                  <textarea required rows="4" placeholder="Bạn cần hỗ trợ vấn đề gì?" className="w-full px-5 py-3.5 rounded-xl border border-gray-200 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition bg-gray-50 focus:bg-white text-sm resize-none"></textarea>
                </div>

                <button type="submit" className="bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 rounded-xl transition shadow-lg uppercase tracking-wide text-sm flex items-center justify-center gap-2">
                  <Send className="h-4 w-4" /> Gửi tin nhắn ngay
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Bản đồ Google Maps cập nhật */}
        <div className="bg-white p-2 rounded-3xl border border-gray-100 shadow-sm overflow-hidden h-[450px]">
          <iframe 
            src="https://maps.google.com/maps?q=Đình%20Hòa%20Thạnh,%20Tân%20Phú,%20Hồ%20Chí%20Minh&t=&z=16&ie=UTF8&iwloc=&output=embed" 
            width="100%" 
            height="100%" 
            style={{ border: 0, borderRadius: '1.25rem' }} 
            allowFullScreen="" 
            loading="lazy" 
            referrerPolicy="no-referrer-when-downgrade"
            title="Google Maps MusicStore"
          ></iframe>
        </div>

      </div>
    </main>
  );
}