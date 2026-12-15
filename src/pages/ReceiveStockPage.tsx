import { Info } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { DemoNotice } from '../components/common/DemoNotice';
import { DEMO_PAPER_ITEMS, DEMO_STAFF_LIST } from '../data/demoData';
import { formatThaiDateBE } from '../lib/thaiDate';

type CountMethod = 'per-pack' | 'total';

export function ReceiveStockPage() {
  const [selectedPaperId, setSelectedPaperId] = useState(DEMO_PAPER_ITEMS[0].id);
  const [packCount, setPackCount] = useState<number>(3);
  const [countMethod, setCountMethod] = useState<CountMethod>('per-pack');
  const [perPackSheets, setPerPackSheets] = useState<number[]>([250, 250, 200]);
  const [totalSheets, setTotalSheets] = useState<number>(700);
  const [receiveDate, setReceiveDate] = useState('2026-12-15');
  const [staffName, setStaffName] = useState(DEMO_STAFF_LIST[0].name);
  const [documentRef, setDocumentRef] = useState('');
  const [note, setNote] = useState('');
  const [previewMessageVisible, setPreviewMessageVisible] = useState(false);

  const activeStaff = DEMO_STAFF_LIST.filter((s) => s.active);
  const selectedPaper = DEMO_PAPER_ITEMS.find((p) => p.id === selectedPaperId);

  const handlePackCountChange = (value: number) => {
    const safeCount = Math.max(1, Math.min(50, Number.isFinite(value) ? value : 1));
    setPackCount(safeCount);
    setPerPackSheets((prev) => {
      const next = [...prev];
      while (next.length < safeCount) {
        next.push(250);
      }
      return next.slice(0, safeCount);
    });
  };

  const handlePerPackSheetChange = (index: number, value: number) => {
    const safeSheets = Math.max(0, Number.isFinite(value) ? value : 0);
    setPerPackSheets((prev) => prev.map((v, i) => (i === index ? safeSheets : v)));
  };

  const perPackSum = perPackSheets
    .slice(0, packCount)
    .reduce((acc, val) => acc + val, 0);

  const handlePreviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPreviewMessageVisible(true);
  };

  return (
    <div className="space-y-6">
      <DemoNotice
        title="หน้าจอตัวอย่างการรับกระดาษเข้า (UI Preview Only)"
        description="หน้านี้ใช้สำหรับทดสอบโครงสร้างฟอร์มและการสลับวิธีบันทึกจำนวนแผ่นต่อห่อเท่านั้น ยังไม่มีการบันทึกข้อมูลจริงลงฐานข้อมูลใน Module 1"
      />

      <form
        onSubmit={handlePreviewSubmit}
        className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <div className="border-b border-slate-200 pb-4">
          <h2 className="text-lg font-bold text-slate-900">แบบฟอร์มรับกระดาษเข้าคลัง</h2>
          <p className="mt-1 text-sm text-slate-500">
            กรอกจำนวนห่อและเลือกวิธีบันทึกจำนวนแผ่นจริง (ระบบไม่สมมติว่า 1 ห่อมี 500 แผ่น)
          </p>
        </div>

        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="receive-paper-item"
                className="block text-sm font-semibold text-slate-800"
              >
                ประเภทกระดาษ / รายการกระดาษ
              </label>
              <select
                id="receive-paper-item"
                value={selectedPaperId}
                onChange={(e) => {
                  setSelectedPaperId(e.target.value);
                  setPreviewMessageVisible(false);
                }}
                className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none focus:ring-2 focus:ring-[#0F3D4C]/20"
              >
                {DEMO_PAPER_ITEMS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.code} · {item.name} ({item.paperType} {item.grammage} แกรม)
                  </option>
                ))}
              </select>
              {selectedPaper && (
                <p className="mt-1.5 text-xs text-slate-500">
                  ยอดตัวอย่างปัจจุบัน: {selectedPaper.unopenedPacks} ห่อยังไม่แกะ ·{' '}
                  {selectedPaper.looseSheets} แผ่นเศษ
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="receive-pack-count"
                className="block text-sm font-semibold text-slate-800"
              >
                จำนวนห่อที่รับเข้า
              </label>
              <input
                id="receive-pack-count"
                type="number"
                min={1}
                max={50}
                value={packCount}
                onChange={(e) => handlePackCountChange(parseInt(e.target.value, 10))}
                className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 font-mono-num text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none focus:ring-2 focus:ring-[#0F3D4C]/20"
              />
              <p className="mt-1.5 text-xs text-slate-500">
                ระบุจำนวนห่อเต็มเป็นเลขจำนวนเต็ม
              </p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <span className="block text-sm font-semibold text-slate-800">
              วิธีบันทึกจำนวนกระดาษ
            </span>
            <p className="mt-0.5 text-xs text-slate-500">
              เลือกวิธีที่สอดคล้องกับการตรวจนับจริงของล็อตกระดาษที่รับเข้า
            </p>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setCountMethod('per-pack')}
                className={`flex min-h-[54px] items-start gap-3 rounded-lg border p-4 text-left transition-colors ${
                  countMethod === 'per-pack'
                    ? 'border-[#0F3D4C] bg-[#0F3D4C]/5 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    countMethod === 'per-pack'
                      ? 'border-[#0F3D4C] bg-[#0F3D4C]'
                      : 'border-slate-400'
                  }`}
                >
                  {countMethod === 'per-pack' && (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </span>
                <span>
                  <span className="block text-sm font-semibold">
                    Option A: บันทึกจำนวนแผ่นแยกแต่ละห่อ
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    ระบุจำนวนแผ่นจริงของห่อที่ 1, ห่อที่ 2, ... แยกทีละห่อ
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setCountMethod('total')}
                className={`flex min-h-[54px] items-start gap-3 rounded-lg border p-4 text-left transition-colors ${
                  countMethod === 'total'
                    ? 'border-[#0F3D4C] bg-[#0F3D4C]/5 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    countMethod === 'total'
                      ? 'border-[#0F3D4C] bg-[#0F3D4C]'
                      : 'border-slate-400'
                  }`}
                >
                  {countMethod === 'total' && (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </span>
                <span>
                  <span className="block text-sm font-semibold">
                    Option B: บันทึกจำนวนแผ่นรวมทั้งหมด
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    ระบุยอดจำนวนแผ่นรวมทั้งล็อตที่รับเข้าในครั้งเดียว
                  </span>
                </span>
              </button>
            </div>

            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
              {countMethod === 'per-pack' ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700">
                      ระบุจำนวนแผ่นแยกแต่ละห่อ ({packCount} ห่อ)
                    </span>
                    <span className="font-mono-num text-xs font-semibold text-[#0F3D4C]">
                      รวมตัวอย่าง: {perPackSum} แผ่น
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {Array.from({ length: Math.min(packCount, 16) }).map((_, idx) => (
                      <div key={idx}>
                        <label
                          htmlFor={`pack-sheet-${idx}`}
                          className="block text-xs font-medium text-slate-600"
                        >
                          ห่อที่ {idx + 1} (แผ่น)
                        </label>
                        <input
                          id={`pack-sheet-${idx}`}
                          type="number"
                          min={1}
                          value={perPackSheets[idx] ?? 0}
                          onChange={(e) =>
                            handlePerPackSheetChange(idx, parseInt(e.target.value, 10))
                          }
                          className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                  {packCount > 16 && (
                    <p className="text-xs text-slate-500">
                      แสดงช่องกรอกตัวอย่าง 16 ห่อแรกในโหมด UI Preview (Module 1)
                    </p>
                  )}
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="total-sheets-input"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    จำนวนแผ่นรวมทั้งหมด (จาก {packCount} ห่อ)
                  </label>
                  <input
                    id="total-sheets-input"
                    type="number"
                    min={1}
                    value={totalSheets}
                    onChange={(e) =>
                      setTotalSheets(Math.max(0, parseInt(e.target.value, 10) || 0))
                    }
                    className="mt-1.5 min-h-[46px] w-full max-w-xs rounded-lg border border-slate-300 bg-white px-3.5 font-mono-num text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
                  />
                  <p className="mt-1.5 text-xs text-slate-500">
                    ระบบจะไม่สมมติจำนวนแผ่นเฉลี่ยต่อห่อโดยอัตโนมัติ
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 border-t border-slate-200 pt-5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="receive-date"
                className="block text-sm font-semibold text-slate-800"
              >
                วันที่รับเข้า (พ.ศ.)
              </label>
              <input
                id="receive-date"
                type="date"
                value={receiveDate}
                onChange={(e) => setReceiveDate(e.target.value)}
                className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 font-mono-num text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
              />
              <p className="mt-1 text-xs text-slate-500">
                แสดงผล: {formatThaiDateBE(receiveDate)}
              </p>
            </div>

            <div>
              <label
                htmlFor="receive-staff"
                className="block text-sm font-semibold text-slate-800"
              >
                ผู้บันทึกรับเข้า
              </label>
              <select
                id="receive-staff"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
              >
                {activeStaff.map((staff) => (
                  <option key={staff.id} value={staff.name}>
                    {staff.name} ({staff.roleTitle})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="receive-doc-ref"
                className="block text-sm font-semibold text-slate-800"
              >
                เลขที่เอกสารอ้างอิง (ถ้ามี)
              </label>
              <input
                id="receive-doc-ref"
                type="text"
                value={documentRef}
                onChange={(e) => setDocumentRef(e.target.value)}
                placeholder="เช่น DN-2026-014"
                className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 font-mono-num text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3D4C] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="receive-note"
              className="block text-sm font-semibold text-slate-800"
            >
              หมายเหตุ
            </label>
            <textarea
              id="receive-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="เช่น ชื่อผู้จำหน่าย หมายเหตุการตรวจนับ (ยังไม่รองรับการแนบไฟล์รูปภาพใน V1)..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3D4C] focus:outline-none focus:ring-2 focus:ring-[#0F3D4C]/20"
            />
          </div>

          {previewMessageVisible && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
            >
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  โหมดทดสอบ UI (Module 1): ยังไม่มีการบันทึกข้อมูลเข้าฐานข้อมูลจริง
                </p>
                <p className="mt-0.5 text-xs text-amber-800">
                  การรับกระดาษเข้า บันทึกเลขที่เอกสารอ้างอิง และสร้างรายการ Ledger แบบ Append-only จะเปิดใช้งานใน Module 4
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={() => {
                setDocumentRef('');
                setNote('');
                setPreviewMessageVisible(false);
              }}
              className="min-h-[46px] rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              ล้างหมายเหตุ
            </button>
            <button
              type="submit"
              className="min-h-[46px] rounded-lg bg-[#0F3D4C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0B2E3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D4C] focus-visible:ring-offset-2"
            >
              ตรวจสอบรูปแบบฟอร์มรับเข้า (ยังไม่บันทึกจริง)
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
