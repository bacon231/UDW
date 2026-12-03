import { ShoppingCart } from 'lucide-react';
import OrderTable from '@/components/admin/OrderTable';

async function getOrdersAndUsers() {
  try {
    const [ordersResponse, usersResponse] = await Promise.all([
      fetch('http://localhost:4000/don_hang', { cache: 'no-store' }),
      fetch('http://localhost:4000/users', { cache: 'no-store' }),
    ]);
    if (!ordersResponse.ok || !usersResponse.ok) throw new Error('API unavailable');
    const [orders, users] = await Promise.all([ordersResponse.json(), usersResponse.json()]);
    return { orders, users, error: '' };
  } catch {
    return { orders: [], users: [], error: 'Không tải được dữ liệu. Hãy kiểm tra JSON Server đang chạy tại cổng 4000.' };
  }
}

export default async function AdminOrdersPage() {
  const { orders, users, error } = await getOrdersAndUsers();
  const pending = orders.filter((order) => ['pending', 'processing'].includes(String(order.trang_thai).toLowerCase())).length;
  const shipping = orders.filter((order) => order.trang_thai === 'shipping').length;
  const completed = orders.filter((order) => ['delivered', 'completed'].includes(order.trang_thai)).length;
  return <div className="mx-auto max-w-[1500px]">
    <div className="mb-7 flex items-start gap-4"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600"><ShoppingCart size={24}/></div><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-red-600">Bán hàng</p><h1 className="mt-1 text-2xl font-extrabold text-gray-900 sm:text-3xl">Quản lý đơn hàng</h1><p className="mt-2 text-sm text-gray-500">Theo dõi đơn hàng và cập nhật trạng thái xử lý.</p></div></div>
    {error && <div role="alert" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">{error}</div>}
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">{[{label:'Tổng đơn hàng',value:orders.length,color:'text-gray-900'},{label:'Cần xử lý',value:pending,color:'text-amber-600'},{label:'Đang giao',value:shipping,color:'text-blue-600'}].map((item)=><div key={item.label} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"><p className="text-sm text-gray-500">{item.label}</p><p className={`mt-2 text-2xl font-extrabold ${item.color}`}>{item.value}</p></div>)}</div>
    <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm"><OrderTable initialOrders={orders} users={users}/></div>
    <p className="mt-4 text-xs text-gray-400">{completed} đơn đã hoàn thành. Chỉ xóa đơn khi thực sự cần thiết vì dữ liệu đơn hàng có thể liên quan đến báo cáo và lịch sử khách hàng.</p>
  </div>;
}
