import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

// Pages manage their own width and padding (the Home hero is full width)
export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-fg">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
