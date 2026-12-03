"use client";
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {ArrowRight,ChevronLeft,ChevronRight,ShoppingCart,Truck,ShieldCheck,Headphones,Music,BookOpen,Users,Play} from 'lucide-react';
import './home.css';
const money=n=>Number(n||0).toLocaleString('vi-VN')+'₫';
const fallback='/instrument-placeholder.svg';
function Photo({src,alt,...props}){return <img src={src||fallback} alt={alt} onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=fallback;}} {...props}/>;}
export default function HomePage(){
 const [data,setData]=useState(null),[error,setError]=useState(''),[slide,setSlide]=useState(0),[tab,setTab]=useState('all'),[copied,setCopied]=useState('');
 useEffect(()=>{let active=true;Promise.all(['banner','danh_muc_san_pham','san_pham','thuong_hieu','bai_viet','phieu_giam_gia'].map(async key=>{const res=await fetch('http://localhost:4000/'+key);if(!res.ok)throw Error();return [key,await res.json()];})).then(rows=>{if(active)setData(Object.fromEntries(rows));}).catch(()=>{if(active)setError('Chưa kết nối được dữ liệu. Hãy chạy npm run dev:all rồi thử lại.');});return()=>{active=false;};},[]);
 useEffect(()=>{const timer=setInterval(()=>setSlide(s=>(s+1)%3),6500);return()=>clearInterval(timer);},[]);
 if(error)return <main className="music-home"><div className="mh-wrap mh-message" role="alert">{error}<button onClick={()=>window.location.reload()}>Thử lại</button></div></main>;
 if(!data)return <main className="music-home"><div className="mh-wrap mh-loading" role="status">Đang chuẩn bị thế giới âm nhạc…</div></main>;
 const products=data.san_pham.filter(p=>p.trang_thai==='hien');
 const cats=data.danh_muc_san_pham.filter(c=>Number(c.trang_thai)===1).sort((a,b)=>a.thu_tu_hien_thi-b.thu_tu_hien_thi);
 const news=data.bai_viet.filter(n=>n.trang_thai==='hien').slice(0,3);
 const featured=[...products].sort((a,b)=>Number(b.noi_bat)-Number(a.noi_bat));
 const shown=featured.filter(p=>tab==='all'||String(p.id_danh_muc)===tab).slice(0,4);
 const catPhoto=c=>products.find(p=>String(p.id_danh_muc)===String(c.id))?.hinh_chinh;
 const guitar=cats.find(c=>c.slug==='guitar'),piano=cats.find(c=>c.slug==='piano');
 const heroPhotos=[products.find(p=>String(p.id_danh_muc)===String(guitar?.id))?.hinh_chinh,products.find(p=>String(p.id_danh_muc)===String(piano?.id))?.hinh_chinh,products[2]?.hinh_chinh];
 const titles=[<>Khơi nguồn<br/>đam mê âm nhạc</>,<>Chạm phím đàn<br/>đánh thức cảm xúc</>,<>Âm thanh riêng<br/>phong cách riêng</>];
 const now=Date.now();
 const vouchers=data.phieu_giam_gia.filter(v=>Number(v.is_active)===1&&Date.parse(v.starts_at.replace(' ','T'))<=now&&Date.parse(v.ends_at.replace(' ','T'))>=now);
 const heading=(title,href='/san-pham',label='Xem tất cả')=><div className="mh-heading"><h2>{title}</h2><Link href={href}>{label} <ArrowRight size={15}/></Link></div>;
 return <main className="music-home">
 <div className="mh-wrap">
 <section className="mh-hero-grid" aria-label="Khám phá nhạc cụ">
 <div className="mh-hero"><Photo className="mh-hero-image" src={heroPhotos[slide]} alt="Nhạc cụ nổi bật"/><div className="mh-shade"/>
 <div className="mh-hero-copy"><span className="mh-eyebrow">ÂM NHẠC KẾT NỐI TÂM HỒN</span><h1>{titles[slide]}</h1><p>Khám phá thế giới nhạc cụ, tìm cảm hứng<br className="mh-desktop"/> và đồng hành cùng đam mê của bạn.</p><Link className="mh-button" href="/san-pham">Khám phá nhạc cụ <ArrowRight size={17}/></Link></div>
 <div className="mh-slider"><div>{[0,1,2].map(i=><button key={i} aria-label={`Banner ${i+1}`} aria-pressed={slide===i} className={slide===i?'active':''} onClick={()=>setSlide(i)}>0{i+1}</button>)}</div><div><button aria-label="Banner trước" onClick={()=>setSlide((slide+2)%3)}><ChevronLeft size={17}/></button><button aria-label="Banner sau" onClick={()=>setSlide((slide+1)%3)}><ChevronRight size={17}/></button></div></div>
 </div>
 <div className="mh-side-promos">{[{cat:piano,title:<>Piano<br/>Tinh hoa<br/>của nghệ thuật</>,src:heroPhotos[1]},{cat:guitar,title:<>Guitar<br/>cho người mới bắt đầu</>,src:heroPhotos[0]}].map((p,i)=><Link key={i} className="mh-promo" href={p.cat?`/danh-muc/${p.cat.slug}`:'/san-pham'}><Photo src={p.src} alt={p.cat?.ten||'Nhạc cụ'}/><div className="mh-shade"/><div><h2>{p.title}</h2>{i===1&&<p>Dễ học · Dễ chơi · Dễ yêu âm nhạc</p>}<span>Khám phá <ArrowRight size={14}/></span></div></Link>)}</div>
 </section>
 <section className="mh-categories" aria-label="Danh mục nhạc cụ">{cats.slice(0,6).map(c=><Link href={`/danh-muc/${c.slug}`} key={c.id}><Photo src={catPhoto(c)||c.image_url} alt={c.ten}/><h2>{c.ten}</h2><span>Xem ngay <ArrowRight size={12}/></span></Link>)}</section>
 <section className="mh-featured"><div className="mh-featured-top">{heading('Sản phẩm nổi bật')}<div className="mh-tabs" role="group" aria-label="Lọc danh mục"><button className={tab==='all'?'active':''} onClick={()=>setTab('all')}>Tất cả</button>{cats.map(c=><button className={tab===String(c.id)?'active':''} key={c.id} onClick={()=>setTab(String(c.id))}>{c.ten}</button>)}</div></div>
 <div className="mh-products">{shown.map(p=><article className="mh-product" key={p.id}><Link className="mh-product-photo" href={`/san-pham/${p.slug}`}><Photo src={p.hinh_chinh} alt={p.ten_san_pham}/></Link><div className="mh-product-info"><Link href={`/san-pham/${p.slug}`}>{p.ten_san_pham}</Link><small>{data.thuong_hieu.find(b=>String(b.id)===String(p.id_thuong_hieu))?.ten} · {Number(p.so_luong_ton_kho)>0?'Còn hàng':'Hết hàng'}</small><div><strong>{money(p.gia)}</strong><Link className="mh-cart" href={`/san-pham/${p.slug}`} aria-label={`Xem và chọn mua ${p.ten_san_pham}`}><ShoppingCart size={17}/></Link></div></div></article>)}</div>{!shown.length&&<p className="mh-empty">Danh mục này chưa có sản phẩm.</p>}</section>
 </div>
 <section className="mh-guide"><div className="mh-wrap mh-guide-inner"><Photo src={heroPhotos[0]} alt="Cảm hứng chơi đàn"/><div className="mh-guide-overlay"/><div className="mh-guide-copy"><span className="mh-eyebrow">HƯỚNG DẪN CHO NGƯỜI MỚI</span><h2>Bắt đầu hành trình<br/>âm nhạc</h2><p>Từ những nốt nhạc đầu tiên đến những giai điệu của riêng bạn.<br/>Tìm nhạc cụ phù hợp và bắt đầu theo cách của mình.</p><Link className="mh-button" href={guitar?`/danh-muc/${guitar.slug}`:'/san-pham'}>Chọn đàn cùng bạn <ArrowRight size={16}/></Link></div><div className="mh-guide-links">{[[Music,'Tìm nhạc cụ phù hợp','/san-pham'],[BookOpen,'Kinh nghiệm cho người mới','/tin-tuc'],[Users,'Kết nối và tư vấn','/lien-he'],[Play,'Khám phá câu chuyện âm nhạc','/gioi-thieu']].map(([Icon,t,url])=><Link key={t} href={url}><Icon size={25}/>{t}</Link>)}</div></div></section>
 <section className="mh-offers"><div className="mh-wrap">{heading(vouchers.length?'Ưu đãi dành cho bạn':'Khám phá thêm nhạc cụ')}<p className="mh-subtitle">{vouchers.length?'Chọn nhạc cụ yêu thích và lưu lại mã ưu đãi phù hợp.':'Thêm lựa chọn cho hành trình âm nhạc của bạn.'}</p><div className="mh-offer-grid">{products.slice(4,7).map(p=><Link className="mh-offer-card" key={p.id} href={`/san-pham/${p.slug}`}><Photo src={p.hinh_chinh} alt={p.ten_san_pham}/><div><h3>{p.ten_san_pham}</h3><p>{p.mo_ta_ngan}</p><strong>{money(p.gia)}</strong><span>Xem sản phẩm <ArrowRight size={12}/></span></div></Link>)}</div>{vouchers.length>0&&<div className="mh-vouchers">{vouchers.map(v=><button key={v.id} onClick={async()=>{try{await navigator.clipboard.writeText(v.ma_phieu);setCopied(v.ma_phieu);}catch{setCopied('');}}}><b>{v.ma_phieu}</b><span>Giảm {v.discount_type==='percent'?v.discount_value+'%':money(v.discount_value)} · Đơn từ {money(v.min_order_amount)}{v.max_discount_amount?` · Tối đa ${money(v.max_discount_amount)}`:''}</span><small>{copied===v.ma_phieu?'Đã sao chép':'Sao chép mã'}</small></button>)}</div>}</div></section>
 <div className="mh-wrap"><section className="mh-brands" aria-label="Thương hiệu">{data.thuong_hieu.filter(b=>Number(b.trang_thai)===1).slice(0,4).map(b=><span key={b.id}>{b.ten}</span>)}</section><section className="mh-news">{heading('Góc kiến thức âm nhạc','/tin-tuc','Xem tất cả bài viết')}<p className="mh-subtitle">Chia sẻ kiến thức, kinh nghiệm và cảm hứng âm nhạc.</p><div className="mh-news-grid">{news.map(n=><Link href={`/tin-tuc/${n.slug}`} key={n.id}><Photo src={n.hinh} alt={n.tieu_de}/><div><small>{new Date(n.created_at).toLocaleDateString('vi-VN')}</small><h3>{n.tieu_de}</h3><p>{n.mo_ta_ngan}</p></div></Link>)}</div></section>
 <section className="mh-services">{[[Truck,'Giao hàng','Thông tin nhận hàng'],[ShieldCheck,'Bảo hành','Tư vấn theo sản phẩm'],[Music,'Đa dạng nhạc cụ','Tìm phong cách riêng'],[Headphones,'Tư vấn tận tâm','Liên hệ cửa hàng']].map(([Icon,t,s])=><Link href="/lien-he" key={t}><Icon size={32}/><div><b>{t}</b><span>{s}</span></div></Link>)}</section></div>
 </main>;
}
