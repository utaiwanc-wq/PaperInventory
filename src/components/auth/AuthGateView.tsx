import {
  AlertCircle,
  Clock,
  LogIn,
  LogOut,
  PackageCheck,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { RequestedRole, ROLE_LABELS, useAuth } from '../../contexts/AuthContext';

export function AuthGateView() {
  const {
    authStatus,
    firebaseUser,
    accessRequest,
    authError,
    isBusy,
    signInWithGoogle,
    signOut,
    submitAccessRequest,
    refreshRoleStatus,
  } = useAuth();

  const [requestedRole, setRequestedRole] = useState<RequestedRole>('staff');
  const [displayName, setDisplayName] = useState(
    firebaseUser?.displayName || firebaseUser?.email?.split('@')[0] || ''
  );

  if (authStatus === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#0F3D4C] text-white">
            <PackageCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-slate-900">PAPER INVENTORY</h1>
          <p className="mt-2 text-sm text-slate-500">
            กำลังตรวจสอบสถานะการเข้าสู่ระบบและสิทธิ์ผู้ใช้งาน...
          </p>
        </div>
      </div>
    );
  }

  if (authStatus === 'signed_out') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 sm:p-6">
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F3D4C] text-white">
              <PackageCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                PAPER INVENTORY
              </h1>
              <p className="text-xs text-slate-500">
                ระบบบริหารจัดการคลังวัสดุกระดาษ · งานบริการพิมพ์
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-6">
            <h2 className="text-base font-bold text-slate-900">
              เข้าสู่ระบบด้วยบัญชี Google
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              เพื่อความปลอดภัยและความถูกต้องในการตรวจสอบ (Audit) ผู้ใช้งานทุกบทบาท (Admin, Staff, หัวหน้าแผนก, ฝ่ายจัดซื้อ) ต้องยืนยันตัวตนด้วยบัญชี Google
            </p>

            {authError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              disabled={isBusy}
              className="mt-6 flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-lg bg-[#0F3D4C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B2E3A] disabled:opacity-60"
            >
              <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{isBusy ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบด้วย Google'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (authStatus === 'unverified_email' || authStatus === 'deactivated') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 sm:p-6">
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-base font-bold text-slate-900">
                {authStatus === 'unverified_email'
                  ? 'บัญชี Google ยังไม่ได้ยืนยันอีเมล'
                  : 'บัญชีผู้ใช้งานถูกปิดการใช้งาน'}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {authStatus === 'unverified_email'
                  ? 'กรุณาใช้บัญชี Google ที่ยืนยันอีเมลเรียบร้อยแล้วในการเข้าสู่ระบบ'
                  : 'บัญชีนี้ถูกปิดการใช้งานโดยผู้ดูแลระบบ กรุณาติดต่อ Admin ของหน่วยงาน'}
              </p>
              <p className="mt-2 font-mono-num text-xs text-slate-500">
                {firebaseUser?.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void signOut()}
            disabled={isBusy}
            className="mt-6 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </div>
    );
  }

  // authStatus === 'pending_approval'
  const handleRequestSubmit = (e: FormEvent) => {
    e.preventDefault();
    const effectiveName =
      displayName.trim() ||
      firebaseUser?.displayName ||
      firebaseUser?.email?.split('@')[0] ||
      'ผู้ใช้งาน';
    void submitAccessRequest(requestedRole, effectiveName);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 sm:p-6">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-base font-bold text-slate-900">
                บัญชีนี้ยังไม่ได้รับการกำหนดสิทธิ์ใช้งาน
              </h1>
              <p className="mt-0.5 font-mono-num text-xs text-slate-500">
                {firebaseUser?.email}
              </p>
            </div>
          </div>
        </div>

        {authError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{authError}</span>
          </div>
        )}

        {accessRequest ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
              <p className="font-semibold text-slate-900">
                {accessRequest.status === 'pending' &&
                  'ส่งคำขออนุมัติสิทธิ์เรียบร้อยแล้ว — กำลังรอ Admin อนุมัติ'}
                {accessRequest.status === 'rejected' &&
                  'คำขอเข้าใช้งานไม่ได้รับการอนุมัติ'}
                {accessRequest.status === 'approved' &&
                  'คำขอได้รับการอนุมัติแล้ว กรุณากดตรวจสอบสถานะ'}
              </p>
              <div className="mt-2 space-y-1 text-xs text-slate-600">
                <p>ชื่อผู้ขอ: {accessRequest.displayName}</p>
                <p>บทบาทที่ขอ: {ROLE_LABELS[accessRequest.requestedRole]}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void refreshRoleStatus()}
                disabled={isBusy}
                className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#0F3D4C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0B2E3A] disabled:opacity-60"
              >
                <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>ตรวจสอบสถานะสิทธิ์</span>
              </button>
              <button
                type="button"
                onClick={() => void signOut()}
                disabled={isBusy}
                className="flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>ออกจากระบบ</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleRequestSubmit} className="mt-5 space-y-4">
            <p className="text-sm text-slate-600">
              กรุณาระบุชื่อและบทบาทที่ต้องการใช้งาน เพื่อส่งคำขอให้ผู้ดูแลระบบ (Admin) อนุมัติสิทธิ์
            </p>

            <div>
              <label
                htmlFor="req-display-name"
                className="block text-xs font-semibold text-slate-700"
              >
                ชื่อ-นามสกุล
              </label>
              <input
                id="req-display-name"
                type="text"
                required
                maxLength={100}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="เช่น สมชาย ใจดี"
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="req-role"
                className="block text-xs font-semibold text-slate-700"
              >
                บทบาทที่ขอใช้งาน
              </label>
              <select
                id="req-role"
                value={requestedRole}
                onChange={(e) => setRequestedRole(e.target.value as RequestedRole)}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
              >
                <option value="staff">เจ้าหน้าที่พิมพ์ (Staff) — รับเข้า / เบิกออก / ดูคลัง</option>
                <option value="dept_head">หัวหน้าแผนก (Department Head) — ดูคลัง / รายงาน</option>
                <option value="procurement">ฝ่ายจัดซื้อ (Procurement) — ดูคลัง / สต๊อกใกล้หมด</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                disabled={isBusy}
                className="flex min-h-[46px] flex-1 items-center justify-center rounded-lg bg-[#0F3D4C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0B2E3A] disabled:opacity-60"
              >
                {isBusy ? 'กำลังส่งคำขอ...' : 'ส่งคำขออนุมัติสิทธิ์'}
              </button>
              <button
                type="button"
                onClick={() => void signOut()}
                disabled={isBusy}
                className="flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>ออกจากระบบ</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
