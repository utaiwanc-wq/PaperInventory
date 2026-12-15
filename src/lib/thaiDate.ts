const THAI_SHORT_MONTHS = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

/**
 * แปลงวันที่ ISO (YYYY-MM-DD) หรือ Date เป็นรูปแบบไทย พ.ศ. เช่น "15 ธ.ค. 2569"
 */
export function formatThaiDateBE(input: string | Date): string {
  if (!input) return '-';
  let date: Date;
  if (typeof input === 'string') {
    const parts = input.split('-');
    if (parts.length === 3) {
      const y = Number(parts[0]);
      const m = Number(parts[1]);
      const d = Number(parts[2]);
      if (Number.isFinite(y) && Number.isFinite(m) && Number.isFinite(d)) {
        date = new Date(y, m - 1, d);
      } else {
        date = new Date(input);
      }
    } else {
      date = new Date(input);
    }
  } else {
    date = input;
  }

  if (Number.isNaN(date.getTime())) return String(input);

  const day = String(date.getDate()).padStart(2, '0');
  const month = THAI_SHORT_MONTHS[date.getMonth()];
  const yearBE = date.getFullYear() + 543;
  return `${day} ${month} ${yearBE}`;
}

/**
 * แปลงวันที่และเวลาเป็นรูปแบบไทย พ.ศ. เช่น "15 ธ.ค. 2569 · 14:20"
 */
export function formatThaiDateTimeBE(input: string | Date, timeText?: string): string {
  const datePart = formatThaiDateBE(input);
  if (timeText) {
    return `${datePart} · ${timeText}`;
  }
  if (input instanceof Date && !Number.isNaN(input.getTime())) {
    const hh = String(input.getHours()).padStart(2, '0');
    const mm = String(input.getMinutes()).padStart(2, '0');
    return `${datePart} · ${hh}:${mm}`;
  }
  return datePart;
}

/**
 * แปลงปี ค.ศ. เป็น พ.ศ.
 */
export function toBuddhistYear(ceYear: number): number {
  return ceYear + 543;
}
