import { ArrowUpRight } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';

export function AuthLayout() {
  const location = useLocation();
  const isSignup = location.pathname.includes('/signup');

  return (
    <div className="min-h-dvh lg:h-dvh flex flex-col bg-white text-[#17283F] lg:overflow-y-auto">
      {/* Top Navigation */}
      <header className="w-full shrink-0 bg-white">
        <div className="mx-auto flex h-12 sm:h-14 max-w-[1360px] items-center justify-between px-5 sm:px-8 lg:px-10">
          <Link to="/login" className="focus:outline-none">
            <BrandLogo size="sm" />
          </Link>

          <div className="flex items-center gap-3 sm:gap-4 text-sm">
            <span className="hidden sm:inline text-[12.5px] text-[#6B788B]">
              {isSignup ? 'Already on LinkSphere?' : 'New to LinkSphere?'}
            </span>
            <Link
              to={isSignup ? '/login' : '/signup'}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#1766DF] hover:text-[#1254B8] transition-colors"
            >
              {isSignup ? 'Sign in' : 'Join now'}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Split Editorial Body */}
      <main className="flex-1 min-h-0 flex items-center py-1">
        <div className="mx-auto grid w-full max-w-[1360px] grid-cols-1 gap-6 px-5 sm:px-8 lg:h-full lg:max-h-[700px] lg:grid-cols-12 lg:gap-9 lg:px-10 items-stretch">
          {/* Left Navy Editorial Hero Card */}
          <div className="hidden lg:flex lg:col-span-6 flex-col justify-between overflow-hidden rounded-[22px] bg-[#102B50] min-h-0 h-full shadow-sm">
            <div className="shrink-0 px-8 pt-5 pb-4 xl:px-9 xl:pt-6 xl:pb-4 2xl:pt-8 2xl:pb-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#B7D2FF]">
                YOUR NEXT CHAPTER STARTS HERE
              </p>
              <h1 className="mt-2 text-[32px] xl:text-[36px] 2xl:text-[42px] font-semibold leading-[1.08] tracking-tight text-white">
                Good people.
                <br />
                Big possibilities.
              </h1>
              <p className="mt-2 max-w-[330px] text-[13px] xl:text-[13.5px] leading-[1.38] text-[#CDDCF0]">
                Connect with people who inspire you.
                <br />
                Share what you know. Build what comes next.
              </p>

              <div className="mt-3 inline-flex items-center gap-2.5 rounded-full bg-[#1D3B61] py-1 pl-1.5 pr-3.5">
                <div className="flex -space-x-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#1D3B61] bg-[#296ED2] text-[9px] font-semibold text-white">
                    SC
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#1D3B61] bg-[#0F766E] text-[9px] font-semibold text-white">
                    MJ
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#1D3B61] bg-[#4338CA] text-[9px] font-semibold text-white">
                    EW
                  </span>
                </div>
                <span className="text-[10.5px] font-medium text-white">
                  A world of people. A place for you.
                </span>
              </div>
            </div>

            <div className="relative flex-1 min-h-[150px]">
              <img
                src="/images/workspace-hero.jpg"
                alt="Modern collaborative workspace"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-[#102B50]/15" />

              <div className="absolute bottom-3.5 left-4 right-4 rounded-[12px] bg-[#102B50]/95 px-4 py-2.5 backdrop-blur-sm">
                <p className="text-[15px] xl:text-[16px] font-semibold leading-snug text-white">
                  Make room for your next big idea.
                </p>
                <p className="mt-0.5 text-[11px] text-[#CDDCF0]">
                  Your network is where possibility becomes reality.
                </p>
              </div>
            </div>
          </div>

          {/* Right Form Container */}
          <div className="flex flex-col justify-center lg:col-span-6 min-h-0">
            <div className="mx-auto w-full max-w-[420px] py-1">
              <Outlet />
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Legal / Brand Footer */}
      <footer className="w-full shrink-0 py-2">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-1 px-5 text-[11px] text-[#6B788B] sm:flex-row sm:px-8 lg:px-10">
          <span>&copy; 2026 LinkSphere</span>
          <div className="flex items-center gap-5">
            <span>Professional Networking</span>
            <Link to="/login" className="hover:text-[#17283F]">
              Sign in
            </Link>
            <Link to="/signup" className="hover:text-[#17283F]">
              Create account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
