import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { MobileBottomNavigation } from './MobileBottomNavigation';
import { Toast } from './Toast';

export function Layout({ children }) {
  return (
    <div className="min-h-screen bg-[#0f0f0f] text-[#f1f1f1]">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="min-w-0 flex-1 px-3 pb-20 pt-4 sm:px-5 md:pb-8 lg:px-7">
          {children}
        </main>
      </div>
      <MobileBottomNavigation />
      <Toast />
    </div>
  );
}
