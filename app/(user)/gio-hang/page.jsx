"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Trash2, Minus, Plus, ArrowRight, ShoppingBag, ShieldCheck, AlertCircle } from 'lucide-react';

export default function CartPage() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const currentUserId = 2; // Giả lập User Minh Anh

  const fetchCartData = async () => {
    try {
      const resCart = await fetch(`http://localhost:4000/gio_hang?id_user=${currentUserId}`);
      const cartData = await resCart.json();

      const resProducts = await fetch('http://localhost:4000/san_pham');
      const productsData = await resProducts.json();

      const combinedData = cartData.map(item => {
        // Fix lỗi sai kiểu dữ liệu (String vs Number) bằng cách ép kiểu Number()
        const productInfo = productsData.find(p => Number(p.id) === Number(item.id_san_pham));
        return {
          ...item,
          product: productInfo || null // Trả về null nếu sản phẩm đã bị xóa
        };
      });

      setCartItems(combinedData);
      setLoading(false);
    } catch (error) {
      console.error("Lỗi tải giỏ hàng", error);
    }
  };

  useEffect(() => {
    fetchCartData();
  }, []);

  const updateQuantity = async (cartItemId, currentQuantity, change) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity < 1) return; 

    try {
      const itemToUpdate = cartItems.find(item => item.id === cartItemId);
      await fetch(`http://localhost:4000/gio_hang/${cartItemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...itemToUpdate,
          so_luong: newQuantity,
          product: undefined, 
          updated_at: new Date().toISOString()
        })
      });

      setCartItems(cartItems.map(item => 
        item.id === cartItemId ? { ...item, so_luong: newQuantity } : item
      ));
    } catch (error) {
      alert("Lỗi cập nhật số lượng!");
    }
  };

  const removeItem = async (cartItemId) => {
    try {
      await fetch(`http://localhost:4000/gio_hang/${cartItemId}`, { method: 'DELETE' });
      setCartItems(cartItems.filter(item => item.id !== cartItemId));
    } catch (error) {
      alert("Lỗi xóa sản phẩm!");
    }
  };

  // TÍNH TỔNG TIỀN: Bỏ qua những sản phẩm bị lỗi (product = null)
  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
      const gia = item.product?.gia || 0;
      return total + (gia * item.so_luong);
    }, 0);
  };

  if (loading) return <div className="py-20 text-center text-lg font-bold">Đang tải giỏ hàng... 🛒</div>;

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8 flex items-center gap-3">
          <ShoppingBag className="w-8 h-8 text-red-600" /> Giỏ hàng của bạn
        </h1>

        {cartItems.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl shadow-sm text-center border border-gray-100">
            <img src="https://cdn-icons-png.flaticon.com/512/11329/11329060.png" alt="Empty Cart" className="w-40 h-40 mx-auto mb-6 opacity-50" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Giỏ hàng trống</h2>
            <p className="text-gray-500 mb-6">Bạn chưa có sản phẩm nào trong giỏ hàng.</p>
            <Link href="/" className="inline-block bg-red-600 hover:bg-red-700 text-white font-bold px-8 py-3.5 rounded-xl transition">
              Tiếp tục mua sắm
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div key={item.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row items-center gap-6">
                  
                  {/* KIỂM TRA XEM SẢN PHẨM CÒN TỒN TẠI KHÔNG */}
                  {!item.product ? (
                    <div className="flex-1 w-full flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-red-50 rounded-xl border border-red-100">
                      <div className="flex items-center gap-3 text-red-600">
                        <AlertCircle className="w-6 h-6" />
                        <span className="font-bold text-sm">Sản phẩm này không còn tồn tại hoặc đã bị gỡ.</span>
                      </div>
                      <button onClick={() => removeItem(item.id)} className="bg-white text-red-600 hover:bg-red-600 hover:text-white px-4 py-2 rounded-lg text-sm font-bold transition border border-red-200">
                        Gỡ khỏi giỏ
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="w-24 h-24 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                        <img src={item.product.hinh_chinh || '/images/no-image.jpg'} alt={item.product.ten_san_pham} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 w-full text-center sm:text-left">
                        <Link href={`/san-pham/${item.product.slug}`} className="text-lg font-bold text-gray-900 hover:text-red-600 transition line-clamp-1 mb-1">
                          {item.product.ten_san_pham}
                        </Link>
                        <p className="text-red-600 font-extrabold mb-3">{(item.product.gia).toLocaleString('vi-VN')}₫</p>
                        
                        <div className="flex items-center justify-center sm:justify-start gap-4">
                          <div className="flex items-center border border-gray-200 rounded-lg bg-gray-50">
                            <button onClick={() => updateQuantity(item.id, item.so_luong, -1)} className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-200 rounded-l-lg transition"><Minus className="w-3 h-3" /></button>
                            <span className="w-10 text-center text-sm font-bold">{item.so_luong}</span>
                            <button onClick={() => updateQuantity(item.id, item.so_luong, 1)} className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-200 rounded-r-lg transition"><Plus className="w-3 h-3" /></button>
                          </div>
                          <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-600 flex items-center gap-1 text-sm font-medium transition">
                            <Trash2 className="w-4 h-4" /> Xóa
                          </button>
                        </div>
                      </div>
                      <div className="hidden sm:block text-right">
                        <p className="text-sm text-gray-500 mb-1">Thành tiền</p>
                        <p className="text-lg font-bold text-gray-900">{(item.product.gia * item.so_luong).toLocaleString('vi-VN')}₫</p>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 sticky top-6">
                <h2 className="text-lg font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Tóm tắt đơn hàng</h2>
                <div className="space-y-4 text-sm text-gray-600 mb-6">
                  <div className="flex justify-between">
                    <span>Tạm tính:</span>
                    <span className="font-bold text-gray-900">{calculateTotal().toLocaleString('vi-VN')}₫</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Phí giao hàng:</span>
                    <span className="font-medium text-green-600">Miễn phí</span>
                  </div>
                </div>
                <div className="border-t border-gray-100 pt-4 mb-6">
                  <div className="flex justify-between items-end">
                    <span className="text-gray-900 font-bold">Tổng cộng:</span>
                    <span className="text-2xl font-extrabold text-red-600">{calculateTotal().toLocaleString('vi-VN')}₫</span>
                  </div>
                  <p className="text-xs text-gray-400 text-right mt-1">(Đã bao gồm VAT)</p>
                </div>
                <Link href="/thanh-toan" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition shadow-lg shadow-red-200">
                  TIẾN HÀNH THANH TOÁN <ArrowRight className="w-5 h-5" />
                </Link>
                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-500 bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <ShieldCheck className="w-4 h-4 text-green-600" /> Bảo mật thanh toán an toàn
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}