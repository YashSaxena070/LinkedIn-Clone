import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-[#F4F6FA] text-[#17283F]">
      <Navbar />
      <main className="mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12 pt-7 pb-24 md:pb-12">
        <Outlet />
      </main>
    </div>
  );
}
