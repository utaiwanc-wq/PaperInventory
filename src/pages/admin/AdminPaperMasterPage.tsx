import { Eye, Info, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { DemoNotice } from '../../components/common/DemoNotice';
import { DEMO_PAPER_ITEMS } from '../../data/demoData';
import { DemoPaperItem } from '../../types/inventory';

export function AdminPaperMasterPage() {
  const [selectedItem, setSelectedItem] = useState<DemoPaperItem | null>(null);
  const [actionMode, setActionMode] = useState<'none' | 'add' | 'edit' | 'view'>('none');

  return (
    <div className="space-y-6">
      <DemoNotice
        title="โครงสร้างหน้าจอผู้ดูแลระบบ: จัดการข้อมูลกระดาษ (UI Placeholder)"
        description="หน้านี้เป็น UI Placeholder สำหรับ Module 1 ยังไม่มีการเพิ่ม แก้ไข หรือบันทึกข้อมูลถาวรลงฐานข้อมูล"
      />

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              ข้อมูลหลักรายการกระดาษ (Paper Master Data · DEMO)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              กำหนดรหัสกระดาษ ชื่อ ประเภท ขนาด แกรม และค่า Min Stock
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedItem(null);
              setActionMode('add');
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F3D4C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B2E3A]"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>เพิ่มรายการกระดาษ</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">รหัสกระดาษ</th>
                <th className="px-4 py-3">ชื่อกระดาษ</th>
                <th className="px-4 py-3">ประเภท</th>
                <th className="px-4 py-3">ขนาด</th>
                <th className="px-4 py-3 text-right">แกรม</th>
                <th className="px-4 py-3 text-right">Min Stock</th>
                <th className="px-4 py-3 text-right">จัดการ (ตัวอย่าง UI)</th>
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
                  <td className="px-4 py-3 text-slate-700">{item.size}</td>
                  <td className="px-4 py-3 text-right font-mono-num text-slate-700">
                    {item.grammage} แกรม
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num text-slate-700">
                    {item.minStockValue} {item.minStockUnit}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedItem(item);
                          setActionMode('view');
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>ดูรายละเอียด</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedItem(item);
                          setActionMode('edit');
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>แก้ไข</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {actionMode !== 'none' && (
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <h3 className="text-base font-bold text-slate-900">
              {actionMode === 'add' && 'ตัวอย่างฟอร์มเพิ่มข้อมูลกระดาษ (UI Placeholder)'}
              {actionMode === 'edit' &&
                `ตัวอย่างฟอร์มแก้ไขข้อมูลกระดาษ: ${selectedItem?.code ?? ''}`}
              {actionMode === 'view' &&
                `รายละเอียดข้อมูลกระดาษ: ${selectedItem?.code ?? ''}`}
            </h3>
            <button
              type="button"
              onClick={() => setActionMode('none')}
              className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              ปิดตัวอย่าง
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <span className="block text-xs font-semibold text-slate-500">รหัสกระดาษ</span>
              <p className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono-num text-sm text-slate-800">
                {actionMode === 'add' ? 'PAPER-XXX (ระบุใน Module 3)' : selectedItem?.code}
              </p>
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-500">ชื่อกระดาษ</span>
              <p className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">
                {actionMode === 'add' ? 'ระบุชื่อกระดาษ...' : selectedItem?.name}
              </p>
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-500">
                ประเภท · ขนาด · แกรม
              </span>
              <p className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">
                {actionMode === 'add'
                  ? 'เลือกประเภท / ขนาด / แกรม'
                  : `${selectedItem?.paperType} · ${selectedItem?.size} · ${selectedItem?.grammage} แกรม`}
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>
              ระบบบันทึกและแก้ไขข้อมูลกระดาษจริง (CRUD) จะเปิดใช้งานใน Module 3
            </span>
          </div>
        </section>
      )}
    </div>
  );
}
