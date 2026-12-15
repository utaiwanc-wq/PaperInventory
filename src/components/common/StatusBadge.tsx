import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { StockStatus } from '../../types/inventory';

interface StatusBadgeProps {
  status: StockStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  if (status === 'ปกติ') {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>ปกติ</span>
      </span>
    );
  }

  if (status === 'ใกล้หมด') {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>ใกล้หมด</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
      <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>หมด</span>
    </span>
  );
}
