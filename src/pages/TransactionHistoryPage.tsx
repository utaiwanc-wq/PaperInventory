import { Lock, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DemoNotice } from '../components/common/DemoNotice';
import {
  DEMO_TRANSACTIONS,
  PAPER_TYPES,
  TRANSACTION_TYPES,
} from '../data/demoData';
import { PaperType, TransactionType } from '../types/inventory';

function TransactionTypeLabel({ type }: { type: TransactionType }) {
  if (type === 'รับเข้า') {
    return (
      <span className="inline-flex whitespace-nowrap rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
        รับเข้า
      </span>
    );
  }
  if (type === 'เบิกออก') {
    return (
      <span className="inline-flex whitespace-nowrap rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
        เบิกออก
      </span>
    );
  }
  if (type === 'ยอดตั้งต้น') {
    return (
      <span className="inline-flex whitespace-nowrap rounded-md border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800">
        ยอดตั้งต้น
      </span>
    );
  }
  if (type === 'เปิดห่อ') {
    return (
      <span className="inline-flex whitespace-nowrap rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-800">
        เปิดห่อ
      </span>
    );
  }
  return (
    <span className="inline-flex whitespace-nowrap rounded-md border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
      ปรับปรุงยอด
    </span>
  );
}

export function TransactionHistoryPage() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedPaperType, setSelectedPaperType] = useState<'all' | PaperType>('all');
  const [selectedTxType, setSelectedTxType] = useState<'all' | TransactionType>('all');

  const filteredTransactions = useMemo(() => {
    return DEMO_TRANSACTIONS.filter((tx) => {
      const matchesStart = !startDate || tx.dateISO >= startDate;
      const matchesEnd = !endDate || tx.dateISO <= endDate;
      const matchesPaperType =
        selectedPaperType === 'all' || tx.paperType === selectedPaperType;
      const matchesTxType = selectedTxType === 'all' || tx.type === selectedTxType;
      return matchesStart && matchesEnd && matchesPaperType && matchesTxType;
    });
  }, [startDate, endDate, selectedPaperType, selectedTxType]);

  const hasFilters =
    startDate !== '' ||
    endDate !== '' ||
    selectedPaperType !== 'all' ||
    selectedTxType !== 'all';

  const handleReset = () => {
    setStartDate('');
    setEndDate('');
    setSelectedPaperType('all');
    setSelectedTxType('all');
  };

  return (
    <div className="space-y-6">
      <DemoNotice
        description="รายการประวัติการรับ-เบิกด้านล่างเป็นข้อมูลตัวอย่าง (DEMO DATA) รองรับแนวทาง Audit Trail แบบบันทึกเพิ่มอย่างเดียว (Append-only) แสดงยอดก่อน-หลัง และเลขที่เอกสารอ้างอิง"
      />

      {/* Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <label
              htmlFor="tx-start-date"
              className="block text-xs font-semibold text-slate-700"
            >
              ตั้งแต่วันที่
            </label>
            <input
              id="tx-start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
            />
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="tx-end-date"
              className="block text-xs font-semibold text-slate-700"
            >
              ถึงวันที่
            </label>
            <input
              id="tx-end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono-num text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
            />
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="tx-paper-type"
              className="block text-xs font-semibold text-slate-700"
            >
              ประเภทกระดาษ
            </label>
            <select
              id="tx-paper-type"
              value={selectedPaperType}
              onChange={(e) =>
                setSelectedPaperType(e.target.value as 'all' | PaperType)
              }
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
            >
              <option value="all">ทุกประเภทกระดาษ</option>
              {PAPER_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="tx-type"
              className="block text-xs font-semibold text-slate-700"
            >
              ประเภทรายการ
            </label>
            <select
              id="tx-type"
              value={selectedTxType}
              onChange={(e) =>
                setSelectedTxType(e.target.value as 'all' | TransactionType)
              }
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none"
            >
              <option value="all">ทั้งหมด</option>
              {TRANSACTION_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end lg:col-span-1">
            <button
              type="button"
              onClick={handleReset}
              disabled={!hasFilters}
              className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>ล้าง</span>
            </button>
          </div>
        </div>
      </section>

      {/* History Table */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              บันทึกประวัติการรับ-เบิก (Audit Ledger · DEMO DATA)
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
              <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span>
                ตามนโยบายตรวจสอบ: รายการที่บันทึกแล้วจะไม่ถูกลบหรือแก้ไขทับ หากผิดพลาดให้บันทึกรายการแก้ไข/กลับรายการแยกต่างหาก
              </span>
            </p>
          </div>
          <span className="font-mono-num text-xs font-medium text-slate-500">
            แสดง {filteredTransactions.length} จาก {DEMO_TRANSACTIONS.length} รายการ
          </span>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-800">
              ไม่พบรายการประวัติในช่วงวันที่หรือเงื่อนไขที่เลือก
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F3D4C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B2E3A]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>แสดงประวัติทั้งหมด</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1120px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3 whitespace-nowrap">วันที่และเวลา (พ.ศ.)</th>
                  <th className="px-4 py-3 whitespace-nowrap">เอกสารอ้างอิง</th>
                  <th className="px-4 py-3 whitespace-nowrap">รหัสกระดาษ</th>
                  <th className="px-4 py-3 whitespace-nowrap">ชื่อกระดาษ</th>
                  <th className="px-4 py-3 whitespace-nowrap">ประเภทรายการ</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">จำนวน</th>
                  <th className="px-4 py-3 whitespace-nowrap">หน่วย</th>
                  <th className="px-4 py-3 whitespace-nowrap">ยอดก่อน → หลัง</th>
                  <th className="px-4 py-3 whitespace-nowrap">ผู้ทำรายการ</th>
                  <th className="px-4 py-3 whitespace-nowrap">หมายเหตุ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3.5 font-mono-num text-xs text-slate-600 whitespace-nowrap">
                      {tx.displayTimestamp}
                    </td>
                    <td className="px-4 py-3.5 font-mono-num text-xs text-slate-600 whitespace-nowrap">
                      {tx.documentRef}
                    </td>
                    <td className="px-4 py-3.5 font-mono-num text-xs font-semibold text-slate-900 whitespace-nowrap">
                      {tx.paperCode}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-900 whitespace-nowrap">
                      {tx.paperName}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <TransactionTypeLabel type={tx.type} />
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono-num font-semibold text-slate-900 whitespace-nowrap">
                      {tx.quantity}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">{tx.unit}</td>
                    <td className="px-4 py-3.5 font-mono-num text-xs text-slate-600 whitespace-nowrap">
                      {tx.beforeBalance} →{' '}
                      <span className="font-semibold text-slate-900">{tx.afterBalance}</span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">{tx.staffName}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">{tx.note}</td>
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
