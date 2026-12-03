import Link from 'next/link';
import { ShieldCheck, Award, Heart, Headphones, CheckCircle2 } from 'lucide-react';

export default function AboutPage() {
  return (
    <main className="bg-gray-50 pb-16 pt-6 min-h-screen">
      <div className="w-[1200px] max-w-[94%] mx-auto">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-8">
          <Link href="/" className="hover:text-red-600 transition">Trang chủ</Link>
          <span>/</span>
          <span className="text-gray-900 font-medium">Giới thiệu</span>
        </div>

        {/* PHẦN 1: BANNER CHÍNH */}
        <div className="relative rounded-3xl overflow-hidden h-[400px] mb-16 shadow-sm flex items-center justify-center text-center">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center"></div>
          <div className="absolute inset-0 bg-zinc-900/70"></div> {/* Lớp phủ tối */}
          
          <div className="relative z-10 p-8 max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6 uppercase tracking-wider">
              Về <span className="text-red-500">Music</span>Store
            </h1>
            <p className="text-gray-200 text-lg md:text-xl leading-relaxed">
              Chúng tôi không chỉ bán nhạc cụ. Chúng tôi trao cho bạn chiếc chìa khóa để mở ra thế giới của những giai điệu và cảm xúc bất tận.
            </p>
          </div>
        </div>

        {/* PHẦN 2: CÂU CHUYỆN THƯƠNG HIỆU (Chia 2 cột) */}
        <div className="flex flex-col lg:flex-row gap-12 items-center mb-20 bg-white p-8 md:p-12 rounded-3xl border border-gray-100 shadow-sm">
          <div className="w-full lg:w-1/2">
            <div className="bg-gray-100 rounded-2xl h-[400px] w-full overflow-hidden relative">
              <img 
                src="https://images.unsplash.com/photo-1460036521480-ff49c08c2781?q=80&w=2073&auto=format&fit=crop" 
                alt="Câu chuyện MusicStore" 
                className="w-full h-full object-cover hover:scale-105 transition duration-700"
              />
            </div>
          </div>
          <div className="w-full lg:w-1/2">
            <h2 className="text-3xl font-bold text-gray-900 mb-6 relative inline-block">
              Hành trình khơi nguồn đam mê
              <span className="absolute -bottom-2 left-0 w-1/2 h-1 bg-red-600 rounded-full"></span>
            </h2>
            <div className="space-y-4 text-gray-600 leading-relaxed text-justify">
              <p>
                Được thành lập từ niềm đam mê mãnh liệt với âm nhạc, <strong>MusicStore</strong> bắt đầu từ một cửa hàng nhỏ với mong muốn mang những cây đàn chất lượng nhất đến tay người yêu nhạc tại Việt Nam.
              </p>
              <p>
                Trải qua nhiều năm phát triển, chúng tôi tự hào trở thành điểm đến tin cậy của hàng ngàn nhạc công, học viên và những người đam mê nghệ thuật. Từ những cây Guitar mộc mạc cho người mới bắt đầu, đến những chiếc Grand Piano sang trọng cho sân khấu chuyên nghiệp, mọi sản phẩm đều được chúng tôi tuyển chọn khắt khe.
              </p>
              <ul className="mt-6 space-y-3">
                <li className="flex items-center gap-3 text-gray-800 font-medium">
                  <CheckCircle2 className="text-red-500 h-5 w-5" /> Hơn 5 năm kinh nghiệm trong ngành nhạc cụ.
                </li>
                <li className="flex items-center gap-3 text-gray-800 font-medium">
                  <CheckCircle2 className="text-red-500 h-5 w-5" /> Đối tác chính thức của Yamaha, Roland, Fender...
                </li>
                <li className="flex items-center gap-3 text-gray-800 font-medium">
                  <CheckCircle2 className="text-red-500 h-5 w-5" /> Phục vụ hơn 10.000 khách hàng trên toàn quốc.
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* PHẦN 3: GIÁ TRỊ CỐT LÕI */}
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 uppercase">Giá trị cốt lõi</h2>
          <p className="text-gray-500 max-w-2xl mx-auto">Những nguyên tắc hoạt động giúp chúng tôi luôn giữ được niềm tin yêu của khách hàng trong suốt chặng đường phát triển.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          
          {/* Card 1 */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition hover:-translate-y-1 group">
            <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-red-600 group-hover:text-white transition">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Chính Hãng 100%</h3>
            <p className="text-gray-600 text-sm leading-relaxed">Cam kết tất cả sản phẩm đều được nhập khẩu chính ngạch, đầy đủ giấy tờ và bảo hành từ nhà sản xuất.</p>
          </div>

          {/* Card 2 */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition hover:-translate-y-1 group">
            <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-red-600 group-hover:text-white transition">
              <Award className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Chất Lượng Cao</h3>
            <p className="text-gray-600 text-sm leading-relaxed">Mỗi nhạc cụ đều trải qua quá trình kiểm tra kỹ thuật (QC) nghiêm ngặt trước khi đến tay khách hàng.</p>
          </div>

          {/* Card 3 */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition hover:-translate-y-1 group">
            <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-red-600 group-hover:text-white transition">
              <Heart className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Tận Tâm</h3>
            <p className="text-gray-600 text-sm leading-relaxed">Làm việc bằng cả trái tim, tư vấn đúng nhu cầu, không chèo kéo, luôn đặt lợi ích của khách hàng lên hàng đầu.</p>
          </div>

          {/* Card 4 */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition hover:-translate-y-1 group">
            <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-red-600 group-hover:text-white transition">
              <Headphones className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Hỗ Trợ 24/7</h3>
            <p className="text-gray-600 text-sm leading-relaxed">Đội ngũ kỹ thuật viên giàu kinh nghiệm luôn sẵn sàng hỗ trợ, bảo trì và sửa chữa nhạc cụ của bạn.</p>
          </div>

        </div>

        {/* PHẦN 4: CALL TO ACTION */}
        <div className="bg-zinc-900 rounded-3xl p-10 md:p-16 text-center shadow-lg relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-red-600 rounded-full blur-[100px] opacity-40"></div>
           <div className="relative z-10">
             <h2 className="text-3xl font-bold text-white mb-6">Bạn đã sẵn sàng đánh thức tài năng âm nhạc?</h2>
             <p className="text-gray-400 mb-10 max-w-2xl mx-auto">Hãy ghé thăm cửa hàng hoặc lướt qua danh mục sản phẩm của chúng tôi để tìm cho mình một người bạn đồng hành hoàn hảo nhất.</p>
             <div className="flex justify-center gap-4">
                <Link href="/danh-muc/guitar" className="bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 rounded-xl transition shadow-lg uppercase tracking-wide text-sm">
                  Khám phá Sản phẩm
                </Link>
                <Link href="/lien-he" className="bg-white hover:bg-gray-100 text-zinc-900 font-bold py-4 px-8 rounded-xl transition uppercase tracking-wide text-sm border border-transparent">
                  Liên hệ Tư vấn
                </Link>
             </div>
           </div>
        </div>

      </div>
    </main>
  );
}