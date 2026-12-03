import './globals.css';

export const metadata = {
  title: 'Music Store - Cửa hàng nhạc cụ',
  description: 'Đồ án website bán nhạc cụ',
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body className="bg-gray-100 text-gray-900">
        {children}
      </body>
    </html>
  );
}