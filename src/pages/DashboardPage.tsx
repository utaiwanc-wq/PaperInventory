import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  FileBarChart,
  FileText,
  Layers,
  PackageX,
} from 'lucide-react';
import { DemoNotice } from '../components/common/DemoNotice';
import { StatusBadge } from '../components/common/StatusBadge';
import { UserRole } from '../contexts/AuthContext';
import { DEMO_PAPER_ITEMS, DEMO_TODAY_ISSUED_SHEETS } from '../data/demoData';
import { PageId } from '../types/inventory';

interface DashboardPageProps {
  onNavigate: (page: PageId) => void;
  userRole: UserRole;
}

export function DashboardPage({ onNavigate, userRole }: DashboardPageProps) {
  const canOperateStock = userRole === 'admin' || userRole === 'staff';
  const totalItems = DEMO_PAPER_ITEMS.length;
  const lowStockItems = DEMO_PAPER_ITEMS.filter((item) => item.status === 'ใกล้หมด');
  const outOfStockItems = DEMO_PAPER_ITEMS.filter((item) => item.status === 'หมด');
  const alertItems = DEMO_PAPER_ITEMS.filter(
    (item) => item.status === 'ใกล้หมด' || item.status === 'หมด'
  );

  return (
    <div className="space-y-6">
      <DemoNotice
        description="การเข้าสู่ระบบด้วย Google และสิทธิ์ผู้ใช้งานเชื่อมต่อ Firebase แล้ว ส่วนตัวเลขสต๊อกในหน้าจอยังเป็นข้อมูลตัวอย่าง (DEMO DATA) จนกว่าจะเริ่ม Module 3–4"
      />

      {/* A. Summary Cards */}
      <section aria-label="สรุปภาพรวมสต๊อกกระดาษ">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-600">
                  จำนวนรายการกระดาษทั้งหมด
                </p>
                <p className="mt-2 font-mono-num text-3xl font-bold text-slate-900">
                  {totalItems}
                </p>
                <p className="mt-1 text-xs text-slate-500">รายการ · DEMO DATA</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0F3D4C]">
                <Layers className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-600">
                  รายการกระดาษใกล้หมด
                </p>
                <p className="mt-2 font-mono-num text-3xl font-bold text-amber-600">
                  {lowStockItems.length}
                </p>
                <p className="mt-1 text-xs text-slate-500">ต่ำกว่าเกณฑ์ขั้นต่ำ · DEMO</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-600">
                  รายการกระดาษหมดสต๊อก
                </p>
                <p className="mt-2 font-mono-num text-3xl font-bold text-red-600">
                  {outOfStockItems.length}
                </p>
                <p className="mt-1 text-xs text-slate-500">คงเหลือ 0 ห่อ 0 แผ่น · DEMO</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                <PackageX className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-600">
                  จำนวนแผ่นที่เบิกใช้วันนี้
                </p>
                <p className="mt-2 font-mono-num text-3xl font-bold text-[#0F3D4C]">
                  {DEMO_TODAY_ISSUED_SHEETS}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  แผ่นเศษ (ไม่รวมยอดห่อ) · DEMO
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0F3D4C]">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* D. Quick Actions & C. Low Stock Alert */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900">การดำเนินการด่วน</h2>
          <p className="mt-1 text-sm text-slate-500">
            {canOperateStock
              ? 'เลือกรายการเพื่อเปิดหน้าจอรับเข้าหรือเบิกจ่ายกระดาษ'
              : 'บทบาทของคุณเป็นแบบอ่านอย่างเดียว (Read-only) สำหรับตรวจสอบคลังและรายงาน'}
          </p>

          {canOperateStock ? (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <button
                type="button"
                onClick={() => onNavigate('receive-stock')}
                className="flex min-h-[52px] w-full items-center justify-between rounded-lg bg-[#0F3D4C] px-5 py-3 text-left text-white transition-colors hover:bg-[#0B2E3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D4C] focus-visible:ring-offset-2"
              >
                <span className="flex items-center gap-3">
                  <ArrowDownToLine className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-semibold">รับกระดาษเข้า</span>
                    <span className="block text-xs text-slate-200">
                      บันทึกแบบแยกห่อหรือยอดแผ่นรวม
                    </span>
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('issue-stock')}
                className="flex min-h-[52px] w-full items-center justify-between rounded-lg border border-[#0F3D4C] bg-white px-5 py-3 text-left text-[#0F3D4C] transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D4C] focus-visible:ring-offset-2"
              >
                <span className="flex items-center gap-3">
                  <ArrowUpFromLine className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-semibold">เบิกกระดาษออก</span>
                    <span className="block text-xs text-slate-500">
                      เบิกเป็นห่อหรือแผ่น · รองรับปุ่ม QR
                    </span>
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <button
                type="button"
                onClick={() => onNavigate('paper-stock')}
                className="flex min-h-[52px] w-full items-center justify-between rounded-lg bg-[#0F3D4C] px-5 py-3 text-left text-white transition-colors hover:bg-[#0B2E3A]"
              >
                <span className="flex items-center gap-3">
                  <Layers className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-semibold">ดูคลังวัสดุกระดาษ</span>
                    <span className="block text-xs text-slate-200">
                      ค้นหาและกรองยอดคงเหลือตามประเภท/สถานะ
                    </span>
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="flex min-h-[52px] w-full items-center justify-between rounded-lg border border-[#0F3D4C] bg-white px-5 py-3 text-left text-[#0F3D4C] transition-colors hover:bg-slate-50"
              >
                <span className="flex items-center gap-3">
                  <FileBarChart className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-semibold">ดูรายงาน Audit A–D</span>
                    <span className="block text-xs text-slate-500">
                      รายงานยอดคงเหลือ รับ-เบิก และตรวจนับจริง
                    </span>
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* C. Low Stock Alert */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                แจ้งเตือนกระดาษใกล้หมดและหมดสต๊อก
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                รายการที่ถึงหรือต่ำกว่า Min Stock (DEMO DATA)
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('paper-stock')}
              className="min-h-[38px] rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              ดูคลังทั้งหมด
            </button>
          </div>

          <div className="mt-4 divide-y divide-slate-200 border-t border-slate-200">
            {alertItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900">
                    <span className="font-mono-num text-xs text-slate-500">
                      {item.code}
                    </span>
                    <span className="truncate">{item.name}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {item.paperType} · {item.grammage} แกรม · เกณฑ์ขั้นต่ำ{' '}
                    <span className="font-mono-num font-medium text-slate-700">
                      {item.minStockValue} {item.minStockUnit}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right text-xs">
                    <span className="font-mono-num font-semibold text-slate-900">
                      {item.unopenedPacks} ห่อ
                    </span>
                    <span className="mx-1 text-slate-300">/</span>
                    <span className="font-mono-num text-slate-600">
                      {item.looseSheets} แผ่น
                    </span>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* B. Paper Stock Overview Table */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              ภาพรวมสต๊อกกระดาษคงเหลือ (DEMO DATA)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              แยกแสดงจำนวนห่อยังไม่แกะและจำนวนแผ่นเศษอย่างชัดเจน (ไม่สมมติ 500 แผ่นต่อห่อ)
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('paper-stock')}
            className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            ค้นหาและกรองรายการ
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[840px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3 whitespace-nowrap">รหัสกระดาษ</th>
                <th className="px-4 py-3 whitespace-nowrap">ชื่อกระดาษ</th>
                <th className="px-4 py-3 whitespace-nowrap">ประเภทกระดาษ</th>
                <th className="px-4 py-3 whitespace-nowrap">ขนาด</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">แกรม</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">
                  จำนวนห่อคงเหลือ
                </th>
                <th className="px-4 py-3 text-right whitespace-nowrap">
                  จำนวนแผ่นคงเหลือ
                </th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Min Stock</th>
                <th className="px-4 py-3 whitespace-nowrap">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              {DEMO_PAPER_ITEMS.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3 font-mono-num text-xs font-semibold text-slate-900 whitespace-nowrap">
                    {item.code}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                    {item.name}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{item.paperType}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{item.size}</td>
                  <td className="px-4 py-3 text-right font-mono-num whitespace-nowrap">
                    {item.grammage} gsm
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num font-semibold text-slate-900 whitespace-nowrap">
                    {item.unopenedPacks} ห่อ
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num text-slate-700 whitespace-nowrap">
                    {item.looseSheets} แผ่น
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num text-slate-600 whitespace-nowrap">
                    {item.minStockValue} {item.minStockUnit}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <StatusBadge status={item.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
