import {
  ArrowDownToLine,
  ArrowUpFromLine,
  FileBarChart,
  FileSpreadsheet,
  History,
  Layers,
  LayoutDashboard,
  PackageCheck,
  QrCode,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { UserRole } from '../../contexts/AuthContext';
import { PageId } from '../../types/inventory';

interface NavItem {
  id: PageId;
  label: string;
  icon: ComponentType<{ className?: string }>;
  roles: UserRole[];
}

const MAIN_NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    roles: ['admin', 'staff', 'dept_head', 'procurement'],
  },
  {
    id: 'paper-stock',
    label: 'คลังวัสดุกระดาษ',
    icon: Layers,
    roles: ['admin', 'staff', 'dept_head', 'procurement'],
  },
  {
    id: 'receive-stock',
    label: 'รับกระดาษเข้า',
    icon: ArrowDownToLine,
    roles: ['admin', 'staff'],
  },
  {
    id: 'issue-stock',
    label: 'เบิกกระดาษออก',
    icon: ArrowUpFromLine,
    roles: ['admin', 'staff'],
  },
  {
    id: 'transaction-history',
    label: 'ประวัติการรับ-เบิก',
    icon: History,
    roles: ['admin', 'staff', 'dept_head', 'procurement'],
  },
  {
    id: 'reports',
    label: 'รายงาน',
    icon: FileBarChart,
    roles: ['admin', 'staff', 'dept_head', 'procurement'],
  },
];

const ADMIN_NAV_ITEMS: NavItem[] = [
  {
    id: 'admin-users',
    label: 'จัดการผู้ใช้งานและสิทธิ์',
    icon: ShieldCheck,
    roles: ['admin'],
  },
  {
    id: 'admin-paper-master',
    label: 'จัดการข้อมูลกระดาษ',
    icon: FileSpreadsheet,
    roles: ['admin'],
  },
  {
    id: 'admin-staff',
    label: 'จัดการรายชื่อพนักงาน',
    icon: Users,
    roles: ['admin'],
  },
  {
    id: 'admin-stock-adjustment',
    label: 'ปรับปรุงยอดสต๊อก',
    icon: SlidersHorizontal,
    roles: ['admin'],
  },
  {
    id: 'admin-qr-code',
    label: 'จัดการ QR Code',
    icon: QrCode,
    roles: ['admin'],
  },
];

interface SidebarProps {
  activePage: PageId;
  userRole: UserRole;
  onSelectPage: (page: PageId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activePage,
  userRole,
  onSelectPage,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleNavigate = (page: PageId) => {
    onSelectPage(page);
    onCloseMobile();
  };

  const visibleMainItems = MAIN_NAV_ITEMS.filter((item) =>
    item.roles.includes(userRole)
  );
  const visibleAdminItems = ADMIN_NAV_ITEMS.filter((item) =>
    item.roles.includes(userRole)
  );

  const navContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5">
        <button
          type="button"
          onClick={() => handleNavigate('dashboard')}
          className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D4C] rounded-md"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0F3D4C] text-white">
            <PackageCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold tracking-tight text-slate-900">
              PAPER INVENTORY
            </span>
            <span className="block truncate text-xs text-slate-500">
              งานบริการพิมพ์
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="ปิดเมนูนำทาง"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav
        aria-label="เมนูหลักระบบจัดการคลังกระดาษ"
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        <div>
          <p className="px-3 pb-2 text-xs font-semibold text-slate-400">
            เมนูหลัก
          </p>
          <ul className="space-y-1">
            {visibleMainItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D4C] ${
                      isActive
                        ? 'bg-[#0F3D4C] text-white'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-white' : 'text-slate-500'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate whitespace-nowrap">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {visibleAdminItems.length > 0 && (
          <div className="mt-6 border-t border-slate-200 pt-5">
            <p className="px-3 pb-2 text-xs font-semibold text-slate-400">
              ผู้ดูแลระบบ (Admin)
            </p>
            <ul className="space-y-1">
              {visibleAdminItems.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D4C] ${
                        isActive
                          ? 'bg-[#0F3D4C] text-white'
                          : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-white' : 'text-slate-500'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate whitespace-nowrap">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </nav>

      <div className="border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
        <p className="font-medium text-slate-700">Module 2 · Auth &amp; RBAC</p>
        <p className="mt-0.5 text-slate-500">Region: asia-southeast1 · พ.ศ.</p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] border-r border-slate-200 bg-white shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
