import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import BlogTable from '@/components/admin/BlogTable';

async function getPostsAndCategories() {
  const [resPosts, resCategories] = await Promise.all([
    fetch('http://localhost:4000/bai_viet', { cache: 'no-store' }),
    fetch('http://localhost:4000/danh_muc_bai_viet', { cache: 'no-store' })
  ]);
  const posts = await resPosts.json();
  const categories = await resCategories.json();
  return { posts, categories };
}

export default async function AdminBlogPage() {
  const { posts, categories } = await getPostsAndCategories();

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between gap-4 mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý Tin tức 📰</h1>
        <Link href="/admin/tin-tuc/them-moi" className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-3 rounded-xl flex items-center gap-2 text-sm uppercase">
          <Plus className="w-5 h-5" /> Viết bài mới
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <BlogTable initialPosts={posts} categories={categories} />
      </div>
    </div>
  );
}