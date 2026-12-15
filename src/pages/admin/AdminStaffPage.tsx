import { Info, Pencil, Power, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { DemoNotice } from '../../components/common/DemoNotice';
import { DEMO_STAFF_LIST } from '../../data/demoData';

export function AdminStaffPage() {
  const [noticeText, setNoticeText] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <DemoNotice
        title="โครงสร้างหน้าจอผู้ดูแลระบบ: จัดการรายชื่อพนักงาน (UI Placeholder)"
        description="หน้านี้เป็น UI Placeholder สำหรับ Module 1 รายชื่อพนักงานเป็น DEMO DATA สำหรับเลือกอ้างอิงในฟอร์มเท่านั้น"
      />

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              รายชื่อพนักงานในแผนกบริการพิมพ์ (DEMO DATA)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              ใช้สำหรับให้พนักงานเลือกชื่อตนเองขณะรับเข้าหรือเบิกกระดาษออก
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setNoticeText(
                'ตัวอย่างปุ่มเพิ่มพนักงาน (UI Placeholder) — ระบบเพิ่มรายชื่อพนักงานจริงจะเปิดใช้งานใน Module 3'
              )
            }
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F3D4C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B2E3A]"
          >
            <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>เพิ่มพนักงาน</span>
          </button>
        </div>

        {noticeText && (
          <div className="mx-5 mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>{noticeText}</span>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">ชื่อ-นามสกุล</th>
                <th className="px-4 py-3">ตำแหน่ง / หน้าที่</th>
                <th className="px-4 py-3">สถานะการใช้งาน</th>
                <th className="px-4 py-3 text-right">จัดการ (ตัวอย่าง UI)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {DEMO_STAFF_LIST.map((staff) => (
                <tr key={staff.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3.5 font-medium text-slate-900">
                    {staff.name}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">{staff.roleTitle}</td>
                  <td className="px-4 py-3.5">
                    {staff.active ? (
                      <span className="inline-flex rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        เปิดใช้งาน
                      </span>
                    ) : (
                      <span className="inline-flex rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                        ปิดใช้งาน
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setNoticeText(
                            `ตัวอย่างปุ่มแก้ไขข้อมูล "${staff.name}" — ระบบแก้ไขจริงจะเปิดใช้งานใน Module 3`
                          )
                        }
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>แก้ไข</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setNoticeText(
                            `ตัวอย่างปุ่มเปิด/ปิดการใช้งาน "${staff.name}" — ไม่มีการเปลี่ยนแปลงข้อมูลจริงใน Module 1`
                          )
                        }
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Power className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{staff.active ? 'ปิดการใช้งาน' : 'เปิดใช้งาน'}</span>
                      </button>
                    </div>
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
