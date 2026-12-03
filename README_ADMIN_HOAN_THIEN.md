# MusicStore — bản quản trị mở rộng

## Chạy dự án
1. Cài Node.js phiên bản phù hợp với Next.js 16.
2. Mở terminal tại thư mục chứa `package.json`.
3. Chạy `npm install`.
4. Chạy `npm run dev:all`.
5. Mở `http://localhost:3000/admin`.

JSON Server dùng `db.json` tại cổng 4000. Dữ liệu mới được bổ sung trong `db.json`: `nhap_kho`, `danh_gia_san_pham`, `nhat_ky_hoat_dong`, `thong_bao`, `cai_dat_cua_hang`.

## Trang quản trị
- `/admin` — Dashboard
- `/admin/san-pham` — Sản phẩm
- `/admin/don-hang` — Đơn hàng
- `/admin/khach-hang` — Khách hàng
- `/admin/bao-cao` — Báo cáo
- `/admin/tin-tuc` — Bài viết
- `/admin/danh-muc` — Danh mục sản phẩm
- `/admin/thuong-hieu` — Thương hiệu
- `/admin/khuyen-mai` — Mã giảm giá
- `/admin/kho-hang` — Nhập kho và tồn kho
- `/admin/danh-gia` — Đánh giá sản phẩm
- `/admin/thong-bao` — Thông báo quản trị
- `/admin/cai-dat` — Cài đặt cửa hàng
- `/admin/phan-quyen` — Tài khoản và vai trò
- `/admin/nhat-ky` — Nhật ký hoạt động

## Giới hạn quan trọng
- JSON Server là backend mô phỏng cho đồ án; nó không tự cung cấp xác thực/ủy quyền an toàn, giao dịch kho nguyên tử, hay nhật ký chống chỉnh sửa.
- Đánh giá sản phẩm bắt đầu bằng collection rỗng; quản trị viên có thể thêm bản ghi hoặc quản lý dữ liệu được bổ sung sau.
- Cài đặt cửa hàng hiện được lưu trong JSON Server; muốn các giá trị tự động xuất hiện ở trang bán hàng, cần nối chúng vào các component tương ứng.
- Thông báo đơn hàng và tồn kho được tổng hợp từ dữ liệu hiện tại, chưa phải thông báo đẩy thời gian thực.
- Cần kiểm thử thủ công các luồng nghiệp vụ trước khi dùng với dữ liệu thật.
