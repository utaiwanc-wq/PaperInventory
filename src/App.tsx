import { useEffect, useState } from 'react';
import { AuthGateView } from './components/auth/AuthGateView';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { useAuth, UserRole } from './contexts/AuthContext';
import { DashboardPage } from './pages/DashboardPage';
import { IssueStockPage } from './pages/IssueStockPage';
import { PaperStockPage } from './pages/PaperStockPage';
import { ReceiveStockPage } from './pages/ReceiveStockPage';
import { ReportsPage } from './pages/ReportsPage';
import { TransactionHistoryPage } from './pages/TransactionHistoryPage';
import { AdminPaperMasterPage } from './pages/admin/AdminPaperMasterPage';
import { AdminQrCodePage } from './pages/admin/AdminQrCodePage';
import { AdminStaffPage } from './pages/admin/AdminStaffPage';
import { AdminStockAdjustmentPage } from './pages/admin/AdminStockAdjustmentPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { PageId } from './types/inventory';

function isPageAllowedForRole(page: PageId, role: UserRole): boolean {
  if (role === 'admin') return true;
  if (role === 'staff') {
    return (
      page === 'dashboard' ||
      page === 'paper-stock' ||
      page === 'receive-stock' ||
      page === 'issue-stock' ||
      page === 'transaction-history' ||
      page === 'reports'
    );
  }
  return (
    page === 'dashboard' ||
    page === 'paper-stock' ||
    page === 'transaction-history' ||
    page === 'reports'
  );
}

export default function App() {
  const { authStatus, profile, signOut } = useAuth();
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (profile && !isPageAllowedForRole(activePage, profile.role)) {
      setActivePage('dashboard');
    }
  }, [activePage, profile]);

  if (authStatus !== 'authorized' || !profile) {
    return <AuthGateView />;
  }

  const effectivePage = isPageAllowedForRole(activePage, profile.role)
    ? activePage
    : 'dashboard';

  const renderPage = () => {
    switch (effectivePage) {
      case 'dashboard':
        return <DashboardPage onNavigate={setActivePage} userRole={profile.role} />;
      case 'paper-stock':
        return <PaperStockPage />;
      case 'receive-stock':
        return <ReceiveStockPage />;
      case 'issue-stock':
        return <IssueStockPage />;
      case 'transaction-history':
        return <TransactionHistoryPage />;
      case 'reports':
        return <ReportsPage />;
      case 'admin-users':
        return <AdminUsersPage />;
      case 'admin-paper-master':
        return <AdminPaperMasterPage />;
      case 'admin-staff':
        return <AdminStaffPage />;
      case 'admin-stock-adjustment':
        return <AdminStockAdjustmentPage />;
      case 'admin-qr-code':
        return <AdminQrCodePage />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activePage={effectivePage}
        userRole={profile.role}
        onSelectPage={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activePage={effectivePage}
          profile={profile}
          onNavigateDashboard={() => setActivePage('dashboard')}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSignOut={() => void signOut()}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {renderPage()}
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 py-3 text-xs text-slate-500 sm:px-6">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
            <span>
              PAPER INVENTORY · หน่วยงานบริการพิมพ์ (Module 2: Firebase Auth &amp; RBAC)
            </span>
            <span>วันที่แสดงผลแบบ พ.ศ. · ข้อมูลสต๊อกในหน้าจอยังเป็น DEMO DATA</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
