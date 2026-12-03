import Link from 'next/link';
import { Plus } from 'lucide-react';
import ProductTable from '@/components/admin/ProductTable';

async function getProductsAndCategories() {
  const [resProducts, resCategories] = await Promise.all([
    fetch('http://localhost:4000/san_pham', { cache: 'no-store' }),
    fetch('http://localhost:4000/danh_muc_san_pham', { cache: 'no-store' })
  ]);
  
  const products = await resProducts.json();
  const categories = await resCategories.json();
  
  return { products, categories };
}

export default async function AdminProductsPage() {
  const { products, categories } = await getProductsAndCategories();

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Quản lý sản phẩm 🎸</h1>
          <p className="text-gray-500 text-sm">Quản lý danh sách đàn, phụ kiện và thông tin chi tiết.</p>
        </div>
        <Link href="/admin/san-pham/them-moi" className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-3 rounded-xl transition shadow-lg flex items-center justify-center gap-2 text-sm uppercase tracking-wide w-max">
          <Plus className="w-5 h-5" /> Thêm sản phẩm mới
        </Link>
      </div>


      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Truyền dữ liệu vào Component con */}
        <ProductTable initialProducts={products} categories={categories} />
      </div>
    </div>
  );
}