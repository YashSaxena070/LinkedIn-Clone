import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-[#F4F2EE] text-[#191919]">
      <Navbar />
      <main className="mx-auto w-full max-w-[1128px] px-3 sm:px-4 lg:px-6 pt-5 pb-20 md:pb-10">
        <Outlet />
      </main>
    </div>
  );
}

