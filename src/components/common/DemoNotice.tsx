import { AlertCircle } from 'lucide-react';

interface DemoNoticeProps {
  title?: string;
  description: string;
}

export function DemoNotice({
  title = 'ข้อมูลตัวอย่างเพื่อการทดสอบ UI (DEMO DATA)',
  description,
}: DemoNoticeProps) {
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#0F3D4C]" aria-hidden="true" />
      <div className="min-w-0">
        <span className="font-semibold text-slate-900">{title}</span>
        <span className="mx-1.5 text-slate-400" aria-hidden="true">·</span>
        <span className="text-slate-600">{description}</span>
      </div>
    </div>
  );
}
