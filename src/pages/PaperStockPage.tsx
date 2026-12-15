import { RotateCcw, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DemoNotice } from '../components/common/DemoNotice';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  DEMO_PAPER_ITEMS,
  PAPER_SIZES,
  PAPER_TYPES,
  STOCK_STATUSES,
} from '../data/demoData';
import { PaperSize, PaperType, StockStatus } from '../types/inventory';

export function PaperStockPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | PaperType>('all');
  const [selectedSize, setSelectedSize] = useState<'all' | PaperSize>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | StockStatus>('all');

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return DEMO_PAPER_ITEMS.filter((item) => {
      const matchesSearch =
        query.length === 0 ||
        item.name.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query) ||
        item.paperType.toLowerCase().includes(query);
      const matchesType = selectedType === 'all' || item.paperType === selectedType;
      const matchesSize = selectedSize === 'all' || item.size === selectedSize;
      const matchesStatus = selectedStatus === 'all' || item.status === selectedStatus;
      return matchesSearch && matchesType && matchesSize && matchesStatus;
    });
  }, [searchQuery, selectedType, selectedSize, selectedStatus]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedType !== 'all' ||
    selectedSize !== 'all' ||
    selectedStatus !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedType('all');
    setSelectedSize('all');
    setSelectedStatus('all');
  };

  return (
    <div className="space-y-6">
      <DemoNotice
        description="ข้อมูลในตารางคลังวัสดุกระดาษเป็น DEMO DATA สำหรับทดสอบการค้นหาและการกรองข้อมูล (แยกจำนวนห่อยังไม่แกะและจำนวนแผ่นเศษ โดยไม่สมมติว่า 1 ห่อมี 500 แผ่น)"
      />

      {/* Search & Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-12">
          <div className="xl:col-span-5">
            <label
              htmlFor="paper-search"
              className="block text-xs font-semibold text-slate-700"
            >
              ค้นหาชื่อกระดาษ หรือรหัสกระดาษ
            </label>
            <div className="relative mt-1.5">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="paper-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="เช่น PAPER-001, A4, กระดาษปอนด์..."
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3D4C] focus:outline-none focus:ring-2 focus:ring-[#0F3D4C]/20"
              />
            </div>
          </div>

          <div className="xl:col-span-2">
            <label
              htmlFor="filter-paper-type"
              className="block text-xs font-semibold text-slate-700"
            >
              ประเภทกระดาษ
            </label>
            <select
              id="filter-paper-type"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as 'all' | PaperType)}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none focus:ring-2 focus:ring-[#0F3D4C]/20"
            >
              <option value="all">ทุกประเภท</option>
              {PAPER_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="xl:col-span-2">
            <label
              htmlFor="filter-paper-size"
              className="block text-xs font-semibold text-slate-700"
            >
              ขนาดกระดาษ
            </label>
            <select
              id="filter-paper-size"
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value as 'all' | PaperSize)}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none focus:ring-2 focus:ring-[#0F3D4C]/20"
            >
              <option value="all">ทุกขนาด</option>
              {PAPER_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>

          <div className="xl:col-span-2">
            <label
              htmlFor="filter-stock-status"
              className="block text-xs font-semibold text-slate-700"
            >
              สถานะสต๊อก
            </label>
            <select
              id="filter-stock-status"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as 'all' | StockStatus)}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F3D4C] focus:outline-none focus:ring-2 focus:ring-[#0F3D4C]/20"
            >
              <option value="all">ทุกสถานะ</option>
              {STOCK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end xl:col-span-1">
            <button
              type="button"
              onClick={handleResetFilters}
              disabled={!hasActiveFilters}
              className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>ล้างค่า</span>
            </button>
          </div>
        </div>
      </section>

      {/* Stock Table */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">
            รายการวัสดุกระดาษในคลัง (DEMO DATA)
          </h2>
          <span className="font-mono-num text-xs font-medium text-slate-500">
            แสดง {filteredItems.length} จาก {DEMO_PAPER_ITEMS.length} รายการ
          </span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-800">
              ไม่พบรายการกระดาษที่ตรงกับเงื่อนไขการค้นหา
            </p>
            <p className="mt-1 text-xs text-slate-500">
              ลองปรับคำค้นหาหรือกดปุ่มล้างตัวกรองเพื่อแสดงรายการตัวอย่างทั้งหมด
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F3D4C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B2E3A]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>แสดงรายการทั้งหมด</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3 whitespace-nowrap">รหัสกระดาษ</th>
                  <th className="px-4 py-3 whitespace-nowrap">ชื่อกระดาษ</th>
                  <th className="px-4 py-3 whitespace-nowrap">ประเภท</th>
                  <th className="px-4 py-3 whitespace-nowrap">ขนาด</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">แกรม</th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">
                    ห่อยังไม่แกะ
                  </th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">
                    แผ่นเศษคงเหลือ
                  </th>
                  <th className="px-4 py-3 text-right whitespace-nowrap">Min Stock</th>
                  <th className="px-4 py-3 whitespace-nowrap">สถานะ</th>
                  <th className="px-4 py-3 whitespace-nowrap">หมายเหตุหน่วยบรรจุ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3.5 font-mono-num text-xs font-semibold text-slate-900 whitespace-nowrap">
                      {item.code}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                      {item.name}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">{item.paperType}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap">{item.size}</td>
                    <td className="px-4 py-3.5 text-right font-mono-num whitespace-nowrap">
                      {item.grammage} แกรม
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono-num font-semibold text-slate-900 whitespace-nowrap">
                      {item.unopenedPacks} ห่อ
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono-num font-semibold text-[#0F3D4C] whitespace-nowrap">
                      {item.looseSheets} แผ่น
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono-num text-slate-600 whitespace-nowrap">
                      {item.minStockValue} {item.minStockUnit}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {item.packVariationNote}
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
