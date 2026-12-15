import { ChevronRight, Home, LogOut, Menu, User } from 'lucide-react';
import { ROLE_LABELS, UserProfileRecord } from '../../contexts/AuthContext';
import { PAGE_METADATA } from '../../data/demoData';
import { PageId } from '../../types/inventory';

interface HeaderProps {
  activePage: PageId;
  profile: UserProfileRecord;
  onNavigateDashboard: () => void;
  onOpenMobileMenu: () => void;
  onSignOut: () => void;
}

export function Header({
  activePage,
  profile,
  onNavigateDashboard,
  onOpenMobileMenu,
  onSignOut,
}: HeaderProps) {
  const pageMeta = PAGE_METADATA[activePage];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="flex min-h-16 items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="เปิดเมนูนำทาง"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D4C] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              {pageMeta.title}
            </h1>
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
            >
              <button
                type="button"
                onClick={onNavigateDashboard}
                className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-[#0F3D4C] whitespace-nowrap"
              >
                <Home className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>PAPER INVENTORY</span>
              </button>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="whitespace-nowrap">{pageMeta.breadcrumbGroup}</span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="font-medium text-slate-800 whitespace-nowrap">
                {pageMeta.title}
              </span>
            </nav>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden items-center rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 whitespace-nowrap md:inline-flex">
            Stock: Demo Data
          </span>

          <div className="hidden items-center gap-2.5 border-l border-slate-200 pl-3 sm:flex">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-[#0F3D4C]">
              <User className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="text-left">
              <p className="max-w-[160px] truncate text-xs font-semibold text-slate-900">
                {profile.displayName}
              </p>
              <p className="max-w-[180px] truncate text-[11px] text-slate-500">
                {ROLE_LABELS[profile.role]}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            aria-label="ออกจากระบบ"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">ออกจากระบบ</span>
          </button>
        </div>
      </div>
    </header>
  );
}
