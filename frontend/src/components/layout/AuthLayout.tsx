import { Outlet } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';

export function AuthLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F4F2EE]">
      <header className="w-full border-b border-black/[0.06] bg-white">
        <div className="mx-auto flex h-16 max-w-[1128px] items-center justify-between px-4 sm:px-6">
          <BrandLogo size="md" />
          <span className="hidden sm:inline-flex items-center rounded-full bg-[#EEF3F8] px-3 py-1 text-xs font-medium text-[#5E5E5E]">
            Spring Boot Microservices Client
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-[420px]">
          <Outlet />
        </div>
      </main>

      <footer className="py-5 text-center text-xs text-[#5E5E5E]">
        LinkSphere &middot; Powered by Spring Cloud Gateway, User, Posts &amp; Connections Services
      </footer>
    </div>
  );
}

