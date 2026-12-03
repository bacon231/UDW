import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="music-footer bg-[#1a1a1a] text-white pt-16 pb-6">
      <div className="w-[1200px] max-w-[94%] mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        {/* Cột 1 */}
        <div>
          <h2 className="text-2xl font-bold mb-4 tracking-tight"><span className="text-red-600">MUSIC</span><span className="text-white">STORE</span></h2>
          <p className="text-sm text-gray-400 leading-relaxed mb-4">
            MUSICSTORE là cửa hàng chuyên cung cấp các loại nhạc cụ chính hãng như Guitar, Piano, Trống, Violin, Keyboard và phụ kiện.
          </p>
          <p className="text-sm text-gray-400 leading-relaxed">
            Chúng tôi luôn hướng đến việc mang đến sản phẩm chất lượng và dịch vụ tốt nhất cho khách hàng.
          </p>
        </div>
        
        {/* Cột 2 */}
        <div>
          <h3 className="text-base font-bold mb-5 uppercase tracking-wide">Về MusicStore</h3>
          <ul className="space-y-3 text-sm text-gray-400">
            <li><Link href="/gioi-thieu" className="hover:text-white transition">Giới thiệu</Link></li>
            <li><Link href="/lien-he" className="hover:text-white transition">Hệ thống cửa hàng</Link></li>
            <li><Link href="/lien-he" className="hover:text-white transition">Liên hệ</Link></li>
            <li><Link href="/tin-tuc" className="hover:text-white transition">Tin tức</Link></li>
          </ul>
        </div>
        
        {/* Cột 3 */}
        <div>
          <h3 className="text-base font-bold mb-5 uppercase tracking-wide">Hỗ trợ khách hàng</h3>
          <ul className="space-y-3 text-sm text-gray-400">
            <li><Link href="/lien-he" className="hover:text-white transition">Hướng dẫn mua hàng</Link></li>
            <li><Link href="/lien-he" className="hover:text-white transition">Chính sách bảo hành</Link></li>
            <li><Link href="/lien-he" className="hover:text-white transition">Chính sách đổi trả</Link></li>
            <li><Link href="/lien-he" className="hover:text-white transition">Hỏi đáp</Link></li>
          </ul>
        </div>
        
        {/* Cột 4 */}
        <div>
          <h3 className="text-base font-bold mb-5 uppercase tracking-wide">Liên hệ</h3>
          <ul className="space-y-4 text-sm text-gray-400">
            <li className="flex items-start gap-3">
              <span className="text-red-500 text-lg">📍</span> 
              <span>TP. Hồ Chí Minh</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-red-500 text-lg">☎</span> 
              <span>0123 456 789</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-red-500 text-lg">✉</span> 
              <span>musicstore@gmail.com</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-red-500 text-lg">🕒</span> 
              <span>08:00 - 21:00</span>
            </li>
          </ul>
        </div>
      </div>
      
      {/* Bản quyền */}
      <div className="w-[1200px] max-w-[94%] mx-auto border-t border-zinc-800 pt-6 text-center text-sm text-gray-500">
        © 2026 MUSICSTORE. All Rights Reserved.
      </div>
    </footer>
  );
}