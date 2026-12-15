import { Info, Printer, QrCode } from 'lucide-react';
import { useState } from 'react';
import { DemoNotice } from '../../components/common/DemoNotice';
import { DEMO_PAPER_ITEMS } from '../../data/demoData';

export function AdminQrCodePage() {
  const [selectedPaperId, setSelectedPaperId] = useState(DEMO_PAPER_ITEMS[0].id);
  const [placeholderNotice, setPlaceholderNotice] = useState<string | null>(null);

  const selectedPaper =
    DEMO_PAPER_ITEMS.find((p) => p.id === selectedPaperId) ?? DEMO_PAPER_ITEMS[0];

  return (
    <div className="space-y-6">
      <DemoNotice
        title="โครงสร้างหน้าจอผู้ดูแลระบบ: จัดการ QR Code (UI Placeholder)"
        description="หน้านี้เป็น UI Placeholder สำหรับแสดงตำแหน่งป้าย QR Code เท่านั้น ระบบสร้าง QR Code จริงและการพิมพ์ป้ายจะพัฒนาใน Module 5"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left selection panel */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-6">
          <h2 className="text-base font-bold text-slate-900">
            เลือกรายการกระดาษสำหรับสร้างป้าย QR
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            QR Code จะบรรจุเฉพาะรหัสกระดาษคงที่ เช่น PAPER-001 (ไม่ฝังยอดคงเหลือลงใน QR)
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="qr-paper-select"
                className="block text-xs font-semibold text-slate-700"
              >
                รายการกระดาษ (DEMO DATA)
              </label>
              <select
                id="qr-paper-select"
                value={selectedPaperId}
                onChange={(e) => {
                  setSelectedPaperId(e.target.value);
                  setPlaceholderNotice(null);
                }}
                className="mt-1.5 min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
              >
                {DEMO_PAPER_ITEMS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.code} · {item.name} ({item.grammage} แกรม)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  setPlaceholderNotice(
                    `ตัวอย่างปุ่มสร้างป้าย QR สำหรับ ${selectedPaper.code} — ระบบสร้าง QR จริงจะเปิดใช้งานใน Module 5`
                  )
                }
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#0F3D4C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B2E3A]"
              >
                <QrCode className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>สร้างป้าย QR Label</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setPlaceholderNotice(
                    'ตัวอย่างปุ่มพิมพ์ป้าย QR Label — ฟังก์ชันสั่งพิมพ์จะเปิดใช้งานใน Module 5'
                  )
                }
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>พิมพ์ป้าย QR</span>
              </button>
            </div>

            {placeholderNotice && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <span>{placeholderNotice}</span>
              </div>
            )}
          </div>
        </section>

        {/* Right QR Label Preview Placeholder */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-6">
          <h2 className="text-base font-bold text-slate-900">
            ตัวอย่างพื้นที่แสดงป้าย QR Code (Placeholder)
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            โครงร่างป้ายติดชั้นวางหรือห่อกระดาษ (ยังไม่ใช่ QR Code จริง)
          </p>

          <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <div className="flex h-36 w-36 items-center justify-center rounded-lg border border-slate-200 bg-white p-3">
              <QrCode className="h-24 w-24 text-slate-400" aria-hidden="true" />
            </div>
            <p className="mt-4 font-mono-num text-base font-bold text-slate-900">
              {selectedPaper.code}
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {selectedPaper.name}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {selectedPaper.paperType} · {selectedPaper.size} ·{' '}
              {selectedPaper.grammage} แกรม
            </p>
            <p className="mt-3 text-[11px] font-medium text-amber-700">
              ตำแหน่งจำลอง QR Code (เปิดใช้งานการสร้าง QR จริงใน Module 5)
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
