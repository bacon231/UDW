import './home.css';
import Header from '@/components/user/Header';
import Footer from '@/components/user/Footer';

export default function UserLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      <div className="flex-grow">
        {children}
      </div>

      <Footer />
    </div>
  );
}