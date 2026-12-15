import { ClipboardCheck, Info, Scale, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { DemoNotice } from '../../components/common/DemoNotice';
import { DEMO_PAPER_ITEMS, DEMO_STAFF_LIST } from '../../data/demoData';
import { formatThaiDateBE } from '../../lib/thaiDate';
import { StockUnit } from '../../types/inventory';

type AdjustmentTab = 'opening-balance' | 'count-session' | 'adjustment';

export function AdminStockAdjustmentPage() {
  const [activeTab, setActiveTab] = useState<AdjustmentTab>('opening-balance');

  // Opening balance state
  const [openingPaperId, setOpeningPaperId] = useState(DEMO_PAPER_ITEMS[0].id);
  const [openingPacks, setOpeningPacks] = useState<number>(10);
  const [openingSheets, setOpeningSheets] = useState<number>(350);
  const [openingDate, setOpeningDate] = useState('2026-12-01');
  const [countedBy, setCountedBy] = useState(DEMO_STAFF_LIST[0].name);
  const [reviewedBy, setReviewedBy] = useState('ผู้ดูแลระบบ (Admin)');

  // Count session state
  const [sessionPeriod, setSessionPeriod] = useState('รายเดือน');
  const [sessionDate, setSessionDate] = useState('2026-12-15');
  const [countPaperId, setCountPaperId] = useState(DEMO_PAPER_ITEMS[3].id);
  const [physicalPacks, setPhysicalPacks] = useState<number>(2);
  const [physicalSheets, setPhysicalSheets] = useState<number>(85);

  // Adjustment / reversal state
  const [adjPaperId, setAdjPaperId] = useState(DEMO_PAPER_ITEMS[0].id);
  const [adjUnit, setAdjUnit] = useState<StockUnit>('ห่อ');
  const [adjQuantity, setAdjQuantity] = useState<string>('0');
  const [relatedTxId, setRelatedTxId] = useState('');
  const [reason, setReason] = useState('');

  const [previewNotice, setPreviewNotice] = useState<string | null>(null);

  const selectedCountPaper =
    DEMO_PAPER_ITEMS.find((p) => p.id === countPaperId) ?? DEMO_PAPER_ITEMS[0];
  const variancePacks = physicalPacks - selectedCountPaper.unopenedPacks;
  const varianceSheets = physicalSheets - selectedCountPaper.looseSheets;

  const handlePreviewSubmit = (e: FormEvent, message: string) => {
    e.preventDefault();
    setPreviewNotice(message);
  };

  return (
    <div className="space-y-6">
      <DemoNotice
        title="โครงสร้างหน้าจอผู้ดูแลระบบ: ยอดตั้งต้น ตรวจนับจริง และปรับปรุงยอด (UI Placeholder)"
        description="หน้านี้รองรับโครงสร้างการทำงานตามมาตรฐาน Audit v1.1 ใน Module 1 เท่านั้น ยังไม่มีการบันทึกหรือแก้ไขยอดสต๊อกจริง"
      />

      {/* Mode Switcher */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('opening-balance');
              setPreviewNotice(null);
            }}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'opening-balance'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>1. ยอดตั้งต้นจากการตรวจนับจริง</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('count-session');
              setPreviewNotice(null);
            }}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'count-session'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Scale className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>2. รอบตรวจนับและกระทบยอด</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('adjustment');
              setPreviewNotice(null);
            }}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'adjustment'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>3. ปรับปรุงยอด / แก้ไขรายการ</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Opening Baseline */}
      {activeTab === 'opening-balance' && (
        <form
          onSubmit={(e) =>
            handlePreviewSubmit(
              e,
              'โหมดทดสอบ UI (Module 1): ยังไม่มีการบันทึกยอดตั้งต้นจริง ระบบบันทึกยอดตั้งต้นจากการตรวจนับจริงจะเปิดใช้งานใน Module 4'
            )
          }
          className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="border-b border-slate-200 pb-4">
            <h2 className="text-lg font-bold text-slate-900">
              บันทึกยอดตั้งต้นจากการตรวจนับจริง (Opening Baseline)
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              กำหนดฐานยอดเริ่มต้นของระบบจากการตรวจนับจริง ณ วันที่เริ่มใช้งาน (ไม่สร้างยอดย้อนหลัง)
            </p>
          </div>

          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            ข้อกำหนดการตรวจนับจริง (v1.1): ห่อที่แกะแล้วแต่ไม่ทราบจำนวนแผ่น
            ต้องนับจำนวนแผ่นจริงให้เรียบร้อยก่อนกรอกข้อมูล ห้ามกรอกค่าประมาณการ
          </div>

          <div className="mt-6 space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="open-paper"
                  className="block text-sm font-semibold text-slate-800"
                >
                  เลือกรายการกระดาษ
                </label>
                <select
                  id="open-paper"
                  value={openingPaperId}
                  onChange={(e) => setOpeningPaperId(e.target.value)}
                  className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
                >
                  {DEMO_PAPER_ITEMS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.code} · {item.name} ({item.grammage} แกรม)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="open-date"
                  className="block text-sm font-semibold text-slate-800"
                >
                  วันที่ตรวจนับยอดตั้งต้น (พ.ศ.)
                </label>
                <input
                  id="open-date"
                  type="date"
                  value={openingDate}
                  onChange={(e) => setOpeningDate(e.target.value)}
                  className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 font-mono-num text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
                />
                <p className="mt-1 text-xs text-slate-500">
                  แสดงผล: {formatThaiDateBE(openingDate)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="open-packs"
                  className="block text-sm font-semibold text-slate-800"
                >
                  จำนวนห่อยังไม่แกะ (นับจริง)
                </label>
                <input
                  id="open-packs"
                  type="number"
                  min={0}
                  value={openingPacks}
                  onChange={(e) =>
                    setOpeningPacks(Math.max(0, parseInt(e.target.value, 10) || 0))
                  }
                  className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 font-mono-num text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="open-sheets"
                  className="block text-sm font-semibold text-slate-800"
                >
                  จำนวนแผ่นเศษ (นับจริงทุกห่อที่เปิดแล้ว)
                </label>
                <input
                  id="open-sheets"
                  type="number"
                  min={0}
                  value={openingSheets}
                  onChange={(e) =>
                    setOpeningSheets(Math.max(0, parseInt(e.target.value, 10) || 0))
                  }
                  className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 font-mono-num text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="open-counter"
                  className="block text-sm font-semibold text-slate-800"
                >
                  ผู้ตรวจนับ (Counted by)
                </label>
                <select
                  id="open-counter"
                  value={countedBy}
                  onChange={(e) => setCountedBy(e.target.value)}
                  className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
                >
                  {DEMO_STAFF_LIST.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="open-reviewer"
                  className="block text-sm font-semibold text-slate-800"
                >
                  ผู้ทบทวน / ผู้อนุมัติ (Reviewed by)
                </label>
                <input
                  id="open-reviewer"
                  type="text"
                  value={reviewedBy}
                  onChange={(e) => setReviewedBy(e.target.value)}
                  className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
                />
              </div>
            </div>

            {previewNotice && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <span>{previewNotice}</span>
              </div>
            )}

            <div className="flex justify-end border-t border-slate-200 pt-5">
              <button
                type="submit"
                className="min-h-[46px] rounded-lg bg-[#0F3D4C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0B2E3A]"
              >
                ตรวจสอบรูปแบบยอดตั้งต้น (ยังไม่บันทึกจริง)
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Tab 2: Physical Count Session */}
      {activeTab === 'count-session' && (
        <form
          onSubmit={(e) =>
            handlePreviewSubmit(
              e,
              'โหมดทดสอบ UI (Module 1): การบันทึกผลตรวจนับจะไม่แก้ไขยอดสต๊อกอัตโนมัติ การปรับปรุงผลต่างต้องทำรายการแยกต่างหากใน Module 6'
            )
          }
          className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="border-b border-slate-200 pb-4">
            <h2 className="text-lg font-bold text-slate-900">
              รอบตรวจนับสต๊อกและกระทบยอด (Physical Count Session)
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              เปรียบเทียบยอดในระบบขณะเริ่มนับ (Snapshot) กับยอดนับจริงแยกหน่วยห่อและแผ่น
            </p>
          </div>

          <div className="mt-6 space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="count-period"
                  className="block text-sm font-semibold text-slate-800"
                >
                  ประเภทรอบตรวจนับ
                </label>
                <select
                  id="count-period"
                  value={sessionPeriod}
                  onChange={(e) => setSessionPeriod(e.target.value)}
                  className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
                >
                  <option value="รายเดือน">รายเดือน</option>
                  <option value="รายไตรมาส">รายไตรมาส</option>
                  <option value="สิ้นปี">ตรวจนับสิ้นปี</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="count-date"
                  className="block text-sm font-semibold text-slate-800"
                >
                  วันที่ตรวจนับ (พ.ศ.)
                </label>
                <input
                  id="count-date"
                  type="date"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 font-mono-num text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
                />
                <p className="mt-1 text-xs text-slate-500">
                  แสดงผล: {formatThaiDateBE(sessionDate)}
                </p>
              </div>

              <div>
                <label
                  htmlFor="count-paper"
                  className="block text-sm font-semibold text-slate-800"
                >
                  รายการกระดาษที่ตรวจนับ
                </label>
                <select
                  id="count-paper"
                  value={countPaperId}
                  onChange={(e) => {
                    const item =
                      DEMO_PAPER_ITEMS.find((p) => p.id === e.target.value) ??
                      DEMO_PAPER_ITEMS[0];
                    setCountPaperId(e.target.value);
                    setPhysicalPacks(item.unopenedPacks);
                    setPhysicalSheets(item.looseSheets);
                  }}
                  className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
                >
                  {DEMO_PAPER_ITEMS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.code} · {item.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">
              <div>
                <span className="block text-xs font-semibold text-slate-500">
                  ยอดในระบบ (Snapshot · DEMO)
                </span>
                <p className="mt-1 font-mono-num text-sm font-semibold text-slate-900">
                  {selectedCountPaper.unopenedPacks} ห่อ /{' '}
                  {selectedCountPaper.looseSheets} แผ่น
                </p>
              </div>
              <div>
                <label
                  htmlFor="physical-packs"
                  className="block text-xs font-semibold text-slate-700"
                >
                  ยอดนับจริง: ห่อยังไม่แกะ
                </label>
                <input
                  id="physical-packs"
                  type="number"
                  min={0}
                  value={physicalPacks}
                  onChange={(e) =>
                    setPhysicalPacks(Math.max(0, parseInt(e.target.value, 10) || 0))
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm text-slate-900"
                />
              </div>
              <div>
                <label
                  htmlFor="physical-sheets"
                  className="block text-xs font-semibold text-slate-700"
                >
                  ยอดนับจริง: แผ่นเศษ
                </label>
                <input
                  id="physical-sheets"
                  type="number"
                  min={0}
                  value={physicalSheets}
                  onChange={(e) =>
                    setPhysicalSheets(Math.max(0, parseInt(e.target.value, 10) || 0))
                  }
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm text-slate-900"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 px-4 py-3 text-xs">
              <span className="font-semibold text-slate-700">
                ผลต่างตัวอย่าง (นับจริง - ระบบ):
              </span>
              <span
                className={`font-mono-num font-bold ${
                  variancePacks !== 0 || varianceSheets !== 0
                    ? 'text-amber-700'
                    : 'text-emerald-700'
                }`}
              >
                {variancePacks >= 0 ? `+${variancePacks}` : variancePacks} ห่อ /{' '}
                {varianceSheets >= 0 ? `+${varianceSheets}` : varianceSheets} แผ่น
              </span>
            </div>

            {previewNotice && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <span>{previewNotice}</span>
              </div>
            )}

            <div className="flex justify-end border-t border-slate-200 pt-5">
              <button
                type="submit"
                className="min-h-[46px] rounded-lg bg-[#0F3D4C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0B2E3A]"
              >
                ตรวจสอบรูปแบบรอบตรวจนับ (ยังไม่บันทึกจริง)
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Tab 3: Stock Adjustment / Reversal */}
      {activeTab === 'adjustment' && (
        <form
          onSubmit={(e) =>
            handlePreviewSubmit(
              e,
              'โหมดทดสอบ UI (Module 1): ฟอร์มปรับปรุงยอดยังไม่มีการบันทึกข้อมูลจริง ระบบจะเปิดใช้งานใน Module 4/6'
            )
          }
          className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="border-b border-slate-200 pb-4">
            <h2 className="text-lg font-bold text-slate-900">
              แบบฟอร์มปรับปรุงยอดสต๊อก / กลับรายการ (Adjustment &amp; Reversal)
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              ต้องระบุเหตุผลทุกครั้ง และสามารถอ้างอิงรหัสรายการเดิมหากเป็นการแก้ไขรายการที่บันทึกผิด
            </p>
          </div>

          <div className="mt-6 space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="adj-paper"
                  className="block text-sm font-semibold text-slate-800"
                >
                  เลือกรายการกระดาษ
                </label>
                <select
                  id="adj-paper"
                  value={adjPaperId}
                  onChange={(e) => setAdjPaperId(e.target.value)}
                  className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
                >
                  {DEMO_PAPER_ITEMS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.code} · {item.name} ({item.grammage} แกรม)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="adj-related-tx"
                  className="block text-sm font-semibold text-slate-800"
                >
                  อ้างอิงรหัสรายการเดิม / รอบตรวจนับ (ถ้ามี)
                </label>
                <input
                  id="adj-related-tx"
                  type="text"
                  value={relatedTxId}
                  onChange={(e) => setRelatedTxId(e.target.value)}
                  placeholder="เช่น TX-2026-005 หรือ CNT-2026-Q4"
                  className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 font-mono-num text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3D4C] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <span className="block text-sm font-semibold text-slate-800">
                  หน่วยที่ปรับปรุง
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjUnit('ห่อ')}
                    className={`min-h-[46px] rounded-lg border px-4 text-sm font-semibold ${
                      adjUnit === 'ห่อ'
                        ? 'border-[#0F3D4C] bg-[#0F3D4C] text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    ห่อ
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjUnit('แผ่น')}
                    className={`min-h-[46px] rounded-lg border px-4 text-sm font-semibold ${
                      adjUnit === 'แผ่น'
                        ? 'border-[#0F3D4C] bg-[#0F3D4C] text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    แผ่น
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="adj-qty"
                  className="block text-sm font-semibold text-slate-800"
                >
                  จำนวนที่ปรับปรุง ({adjUnit})
                </label>
                <input
                  id="adj-qty"
                  type="number"
                  value={adjQuantity}
                  onChange={(e) => setAdjQuantity(e.target.value)}
                  className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 font-mono-num text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="adj-reason"
                className="block text-sm font-semibold text-slate-800"
              >
                เหตุผลการปรับปรุงยอด <span className="text-red-600">* จำเป็นต้องระบุ</span>
              </label>
              <textarea
                id="adj-reason"
                required
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="เช่น ปรับปรุงผลต่างจากการตรวจนับจริง หรือแก้ไขรายการบันทึกผิด..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3D4C] focus:outline-none"
              />
            </div>

            {previewNotice && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <span>{previewNotice}</span>
              </div>
            )}

            <div className="flex justify-end border-t border-slate-200 pt-5">
              <button
                type="submit"
                className="min-h-[46px] rounded-lg bg-[#0F3D4C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0B2E3A]"
              >
                ตรวจสอบรูปแบบปรับปรุงยอด (ยังไม่บันทึกจริง)
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
