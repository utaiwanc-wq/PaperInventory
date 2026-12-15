import { Info, PackageOpen, QrCode } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { DemoNotice } from '../components/common/DemoNotice';
import { DEMO_PAPER_ITEMS, DEMO_STAFF_LIST } from '../data/demoData';
import { StockUnit } from '../types/inventory';

export function IssueStockPage() {
  const [qrNoticeVisible, setQrNoticeVisible] = useState(false);
  const [selectedPaperId, setSelectedPaperId] = useState(DEMO_PAPER_ITEMS[0].id);
  const [staffName, setStaffName] = useState(DEMO_STAFF_LIST[0].name);
  const [issueUnit, setIssueUnit] = useState<StockUnit>('แผ่น');
  const [quantity, setQuantity] = useState<number>(50);
  const [jobName, setJobName] = useState('');
  const [documentRef, setDocumentRef] = useState('');
  const [note, setNote] = useState('');
  const [previewMessageVisible, setPreviewMessageVisible] = useState(false);

  const activeStaff = DEMO_STAFF_LIST.filter((s) => s.active);
  const selectedPaper = DEMO_PAPER_ITEMS.find((p) => p.id === selectedPaperId);

  const handlePreviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPreviewMessageVisible(true);
  };

  return (
    <div className="space-y-6">
      <DemoNotice
        title="หน้าจอตัวอย่างการเบิกกระดาษออก (UI Preview Only)"
        description="หน้านี้ใช้สำหรับทดสอบโครงสร้างฟอร์มเบิกกระดาษและจุดเชื่อมต่อ QR Code เท่านั้น ยังไม่ขอสิทธิ์กล้องและยังไม่หักยอดสต๊อกจริงใน Module 1"
      />

      <div className="mx-auto max-w-4xl space-y-6">
        {/* Prominent QR Code Scanning Entry Point */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                เลือกกระดาษอย่างรวดเร็วด้วย QR Code
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                สำหรับใช้งานบนแท็บเล็ตหรือมือถือ ณ จุดจัดเก็บกระดาษ (มีตัวเลือกค้นหาด้วยตนเองด้านล่าง)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setQrNoticeVisible(true)}
              className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2.5 rounded-lg bg-[#0F3D4C] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B2E3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D4C] focus-visible:ring-offset-2"
            >
              <QrCode className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>สแกน QR Code กระดาษ</span>
            </button>
          </div>

          {qrNoticeVisible && (
            <div
              role="status"
              className="mt-4 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
            >
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  ระบบสแกน QR Code จะเปิดใช้งานใน Module 5
                </p>
                <p className="mt-0.5 text-xs text-amber-800">
                  ใน Module 1 ยังไม่มีการขอสิทธิ์เข้าถึงกล้อง กรุณาเลือกรายการกระดาษด้วยตนเองจากช่องด้านล่าง
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Manual Issue Form */}
        <form
          onSubmit={handlePreviewSubmit}
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="border-b border-slate-200 pb-4">
            <h2 className="text-lg font-bold text-slate-900">
              แบบฟอร์มเบิกกระดาษออก (เลือกด้วยตนเอง)
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              ระบุรายการกระดาษ ชื่อผู้เบิก หน่วยการเบิก (ห่อ หรือ แผ่น) และชื่องานพิมพ์
            </p>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="issue-paper-select"
                className="block text-sm font-semibold text-slate-800"
              >
                เลือกรายการกระดาษ
              </label>
              <select
                id="issue-paper-select"
                value={selectedPaperId}
                onChange={(e) => {
                  setSelectedPaperId(e.target.value);
                  setPreviewMessageVisible(false);
                }}
                className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none focus:ring-2 focus:ring-[#0F3D4C]/20"
              >
                {DEMO_PAPER_ITEMS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.code} · {item.name} ({item.grammage} แกรม) — ตัวอย่างคงเหลือ:{' '}
                    {item.unopenedPacks} ห่อ / {item.looseSheets} แผ่น
                  </option>
                ))}
              </select>
              {selectedPaper && (
                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                  <span>
                    ห่อยังไม่แกะ (DEMO):{' '}
                    <strong className="font-mono-num text-slate-900">
                      {selectedPaper.unopenedPacks} ห่อ
                    </strong>
                  </span>
                  <span className="text-slate-300" aria-hidden="true">|</span>
                  <span>
                    แผ่นเศษคงเหลือ (DEMO):{' '}
                    <strong className="font-mono-num text-slate-900">
                      {selectedPaper.looseSheets} แผ่น
                    </strong>
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="issue-staff-select"
                  className="block text-sm font-semibold text-slate-800"
                >
                  ชื่อพนักงานผู้เบิก
                </label>
                <select
                  id="issue-staff-select"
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
                <p className="mt-1 text-xs text-slate-500">
                  รายชื่ออ้างอิงผู้ทำรายการ (DEMO DATA)
                </p>
              </div>

              <div>
                <span className="block text-sm font-semibold text-slate-800">
                  หน่วยที่ต้องการเบิก
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIssueUnit('ห่อ')}
                    className={`min-h-[46px] rounded-lg border px-4 text-sm font-semibold transition-colors ${
                      issueUnit === 'ห่อ'
                        ? 'border-[#0F3D4C] bg-[#0F3D4C] text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    เบิกเป็น ห่อ
                  </button>
                  <button
                    type="button"
                    onClick={() => setIssueUnit('แผ่น')}
                    className={`min-h-[46px] rounded-lg border px-4 text-sm font-semibold transition-colors ${
                      issueUnit === 'แผ่น'
                        ? 'border-[#0F3D4C] bg-[#0F3D4C] text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    เบิกเป็น แผ่น
                  </button>
                </div>
              </div>
            </div>

            {issueUnit === 'แผ่น' && (
              <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
                <PackageOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#0F3D4C]" aria-hidden="true" />
                <span>
                  หมายเหตุมาตรฐานการตรวจนับ (v1.1): หากแผ่นเศษไม่พอและต้องแกะห่อใหม่ ระบบใน Module 4 จะให้บันทึกจำนวนแผ่นที่นับได้จริงจากห่อนั้นก่อนเบิก (ไม่สมมติ 500 แผ่น/ห่อ)
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="issue-quantity"
                  className="block text-sm font-semibold text-slate-800"
                >
                  จำนวนที่เบิก ({issueUnit})
                </label>
                <input
                  id="issue-quantity"
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))
                  }
                  className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 font-mono-num text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="issue-job-name"
                  className="block text-sm font-semibold text-slate-800"
                >
                  ชื่องาน หรือวัตถุประสงค์การเบิก
                </label>
                <input
                  id="issue-job-name"
                  type="text"
                  value={jobName}
                  onChange={(e) => setJobName(e.target.value)}
                  placeholder="เช่น พิมพ์คู่มือนักศึกษา"
                  className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3D4C] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="issue-doc-ref"
                  className="block text-sm font-semibold text-slate-800"
                >
                  เลขที่ใบเบิก / ใบงาน (ถ้ามี)
                </label>
                <input
                  id="issue-doc-ref"
                  type="text"
                  value={documentRef}
                  onChange={(e) => setDocumentRef(e.target.value)}
                  placeholder="เช่น REQ-2026-089"
                  className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 font-mono-num text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3D4C] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="issue-note"
                className="block text-sm font-semibold text-slate-800"
              >
                หมายเหตุเพิ่มเติม
              </label>
              <textarea
                id="issue-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="รายละเอียดเพิ่มเติม (ถ้ามี)..."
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
                    โหมดทดสอบ UI (Module 1): ยังไม่มีการบันทึกหรือหักยอดสต๊อกจริง
                  </p>
                  <p className="mt-0.5 text-xs text-amber-800">
                    การตรวจสอบยอดคงเหลือ (ป้องกันติดลบ) และบันทึกรายการเบิกจริงจะพัฒนาใน Module 4
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-5">
              <button
                type="button"
                onClick={() => {
                  setJobName('');
                  setDocumentRef('');
                  setNote('');
                  setPreviewMessageVisible(false);
                }}
                className="min-h-[46px] rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                ล้างข้อความ
            </button>
              <button
                type="submit"
                className="min-h-[46px] rounded-lg bg-[#0F3D4C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0B2E3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D4C] focus-visible:ring-offset-2"
              >
                ตรวจสอบรูปแบบฟอร์มเบิก (ยังไม่บันทึกจริง)
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
