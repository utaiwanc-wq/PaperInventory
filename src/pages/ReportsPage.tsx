import { Download, FileSpreadsheet, Info } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DemoNotice } from '../components/common/DemoNotice';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  DEMO_BASELINE_DATE,
  DEMO_PAPER_ITEMS,
  DEMO_STOCK_COUNTS,
  DEMO_TRANSACTIONS,
} from '../data/demoData';
import { formatThaiDateBE } from '../lib/thaiDate';

type ReportTab = 'balance' | 'ledger' | 'reconciliation' | 'adjustments';

export function ReportsPage() {
  const [activeTab, setActiveTab] = useState<ReportTab>('balance');
  const [asOfDate, setAsOfDate] = useState('2026-12-15');
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2026-12-31');

  const ledgerRows = useMemo(() => {
    return DEMO_TRANSACTIONS.filter((tx) => {
      const inRange =
        (!startDate || tx.dateISO >= startDate) &&
        (!endDate || tx.dateISO <= endDate);
      return inRange;
    });
  }, [startDate, endDate]);

  const adjustmentRows = useMemo(() => {
    return DEMO_TRANSACTIONS.filter((tx) => {
      const inRange =
        (!startDate || tx.dateISO >= startDate) &&
        (!endDate || tx.dateISO <= endDate);
      return (tx.type === 'ปรับปรุงยอด' || tx.type === 'ยอดตั้งต้น') && inRange;
    });
  }, [startDate, endDate]);

  return (
    <div className="space-y-6">
      <DemoNotice
        description="หน้าจอรายงานเพื่อการตรวจสอบ (Audit Reports A–D) แสดงข้อมูลตัวอย่าง DEMO DATA เท่านั้น และยังไม่เปิดใช้งานการส่งออกไฟล์ (จะเปิดใน Module 6)"
      />

      {/* Report Controls & Disabled Export Notice */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <span className="block text-xs font-semibold text-slate-600">
              ประเภทรายงาน (ตามมาตรฐาน Audit v1.1)
            </span>
            <div className="mt-2 inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setActiveTab('balance')}
                className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'balance'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                A. รายงานยอดคงเหลือ
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('ledger')}
                className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'ledger'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                B. รายงานรับ-เบิก (Ledger)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('reconciliation')}
                className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'reconciliation'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                C. รายงานตรวจนับและกระทบยอด
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('adjustments')}
                className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'adjustments'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                D. ประวัติปรับปรุงยอด
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            {activeTab === 'balance' ? (
              <div>
                <label
                  htmlFor="report-as-of-date"
                  className="block text-xs font-semibold text-slate-700"
                >
                  ยอดคงเหลือ ณ วันที่ (พ.ศ.)
                </label>
                <input
                  id="report-as-of-date"
                  type="date"
                  value={asOfDate}
                  onChange={(e) => setAsOfDate(e.target.value)}
                  className="mt-1.5 min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
                />
              </div>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="report-start-date"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    ช่วงวันที่เริ่มต้น
                  </label>
                  <input
                    id="report-start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1.5 min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="report-end-date"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    ถึงวันที่
                  </label>
                  <input
                    id="report-end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-1.5 min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
                  />
                </div>
              </>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="inline-flex min-h-[42px] cursor-not-allowed items-center gap-2 rounded-lg border border-slate-300 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-400"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="inline-flex min-h-[42px] cursor-not-allowed items-center gap-2 rounded-lg border border-slate-300 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-400"
              >
                <FileSpreadsheet className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Export Excel</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            <span>
              ปุ่ม Export CSV และ Export Excel ถูกปิดการใช้งานชั่วคราว — ฟังก์ชันส่งออกไฟล์ CSV ที่เปิดได้ในโปรแกรมสเปรดชีตจะพัฒนาใน Module 6
            </span>
          </div>
          <p className="pl-6 text-slate-500">
            หมายเหตุฐานข้อมูลตั้งต้น (Opening Baseline): ยอดตั้งต้นตัวอย่างเริ่มตรวจนับจริง ณ วันที่{' '}
            <span className="font-mono-num font-semibold text-slate-700">
              {formatThaiDateBE(DEMO_BASELINE_DATE)}
            </span>{' '}
            และไม่มีข้อมูลการเคลื่อนไหวย้อนหลังก่อนวันที่ดังกล่าว
          </p>
        </div>
      </section>

      {/* Report Content Table */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">
            {activeTab === 'balance' && 'รายงาน A: ยอดคงเหลือ ณ วันที่เลือก (DEMO DATA)'}
            {activeTab === 'ledger' && 'รายงาน B: บัญชีรับ-เบิกกระดาษ (DEMO DATA)'}
            {activeTab === 'reconciliation' &&
              'รายงาน C: ผลการตรวจนับจริงและกระทบยอด (DEMO DATA)'}
            {activeTab === 'adjustments' &&
              'รายงาน D: ประวัติยอดตั้งต้นและการปรับปรุงยอด (DEMO DATA)'}
          </h2>
          <span className="font-mono-num text-xs text-slate-500">
            {activeTab === 'balance'
              ? `ณ วันที่ ${formatThaiDateBE(asOfDate)} · ${DEMO_PAPER_ITEMS.length} รายการ`
              : `ช่วงวันที่ ${formatThaiDateBE(startDate)} ถึง ${formatThaiDateBE(endDate)}`}
          </span>
        </div>

        {activeTab === 'balance' && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3">รหัสกระดาษ</th>
                  <th className="px-4 py-3">ชื่อกระดาษ</th>
                  <th className="px-4 py-3">ประเภท</th>
                  <th className="px-4 py-3">ขนาด / แกรม</th>
                  <th className="px-4 py-3 text-right">ห่อคงเหลือ</th>
                  <th className="px-4 py-3 text-right">แผ่นคงเหลือ</th>
                  <th className="px-4 py-3 text-right">Min Stock</th>
                  <th className="px-4 py-3">สถานะ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {DEMO_PAPER_ITEMS.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-mono-num text-xs font-semibold text-slate-900">
                      {item.code}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">{item.name}</td>
                    <td className="px-4 py-3 text-slate-700">{item.paperType}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {item.size} · {item.grammage} แกรม
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num font-semibold text-slate-900">
                      {item.unopenedPacks} ห่อ
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num text-slate-700">
                      {item.looseSheets} แผ่น
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num text-slate-600">
                      {item.minStockValue} {item.minStockUnit}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {(activeTab === 'ledger' || activeTab === 'adjustments') && (
          <div className="overflow-x-auto">
            {(activeTab === 'ledger' ? ledgerRows : adjustmentRows).length === 0 ? (
              <div className="px-6 py-10 text-center text-sm text-slate-500">
                ไม่พบข้อมูลตัวอย่างในช่วงวันที่ที่เลือก
              </div>
            ) : (
              <table className="w-full min-w-[1040px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="px-4 py-3">วันที่และเวลา (พ.ศ.)</th>
                    <th className="px-4 py-3">เอกสารอ้างอิง</th>
                    <th className="px-4 py-3">รหัส / ชื่อกระดาษ</th>
                    <th className="px-4 py-3">ประเภท</th>
                    <th className="px-4 py-3 text-right">จำนวน</th>
                    <th className="px-4 py-3">ยอดก่อน → หลัง</th>
                    <th className="px-4 py-3">ผู้ทำรายการ / บัญชีบันทึก</th>
                    <th className="px-4 py-3">เหตุผล / งาน</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {(activeTab === 'ledger' ? ledgerRows : adjustmentRows).map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-mono-num text-xs text-slate-600 whitespace-nowrap">
                        {row.displayTimestamp}
                      </td>
                      <td className="px-4 py-3 font-mono-num text-xs text-slate-700 whitespace-nowrap">
                        {row.documentRef}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-mono-num text-xs font-semibold text-slate-900">
                          {row.paperCode}
                        </span>
                        <span className="mx-1.5 text-slate-300">·</span>
                        <span className="font-medium text-slate-900">{row.paperName}</span>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-slate-800 whitespace-nowrap">
                        {row.type}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num font-semibold text-slate-900 whitespace-nowrap">
                        {row.quantity} {row.unit}
                      </td>
                      <td className="px-4 py-3 font-mono-num text-xs text-slate-600 whitespace-nowrap">
                        {row.beforeBalance} → {row.afterBalance}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700 whitespace-nowrap">
                        {row.staffName} · {row.recordedByPlaceholder}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'reconciliation' && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3">รอบนับ / วันที่ (พ.ศ.)</th>
                  <th className="px-4 py-3">รหัส / ชื่อกระดาษ</th>
                  <th className="px-4 py-3 text-right">ยอดระบบ (ห่อ / แผ่น)</th>
                  <th className="px-4 py-3 text-right">ยอดนับจริง (ห่อ / แผ่น)</th>
                  <th className="px-4 py-3 text-right">ผลต่าง (ห่อ / แผ่น)</th>
                  <th className="px-4 py-3">ผู้ตรวจนับ / ผู้ทบทวน</th>
                  <th className="px-4 py-3">ผลการดำเนินการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {DEMO_STOCK_COUNTS.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-mono-num text-xs text-slate-700 whitespace-nowrap">
                      <span className="font-semibold text-slate-900">{row.sessionCode}</span>
                      <span className="block text-slate-500">
                        {formatThaiDateBE(row.countDate)}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="font-mono-num text-xs font-semibold text-slate-900">
                        {row.paperCode}
                      </span>
                      <span className="mx-1.5 text-slate-300">·</span>
                      <span className="font-medium text-slate-900">{row.paperName}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num text-xs text-slate-700 whitespace-nowrap">
                      {row.systemPacks} ห่อ / {row.systemSheets} แผ่น
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num text-xs font-semibold text-slate-900 whitespace-nowrap">
                      {row.physicalPacks} ห่อ / {row.physicalSheets} แผ่น
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num text-xs font-semibold whitespace-nowrap">
                      <span
                        className={
                          row.variancePacks !== 0 || row.varianceSheets !== 0
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }
                      >
                        {row.variancePacks >= 0 ? `+${row.variancePacks}` : row.variancePacks}{' '}
                        ห่อ /{' '}
                        {row.varianceSheets >= 0
                          ? `+${row.varianceSheets}`
                          : row.varianceSheets}{' '}
                        แผ่น
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700 whitespace-nowrap">
                      <span>นับ: {row.countedBy}</span>
                      <span className="block text-slate-500">ตรวจ: {row.reviewedBy}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <span>{row.disposition}</span>
                      {row.linkedAdjustmentId && (
                        <span className="mt-0.5 block font-mono-num text-[11px] text-[#0F3D4C]">
                          อ้างอิงรายการปรับปรุง: {row.linkedAdjustmentId}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

