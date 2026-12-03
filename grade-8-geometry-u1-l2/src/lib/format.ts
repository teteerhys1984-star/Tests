import { sanitizeMath } from '../components/MathText';

/** تحويل نص يحتوي مقاطع رياضية $...$ إلى نص عادي مقروء (للتقرير والإرسال والمراجعة). */
export function plainMathText(text: string): string {
  return text
    .split('$')
    .map((segment, index) => (index % 2 === 1 ? sanitizeMath(segment) : segment))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

const dateFormatter = new Intl.DateTimeFormat('ar-SY', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatDateTime(epoch: number): string {
  try {
    return dateFormatter.format(new Date(epoch));
  } catch {
    return new Date(epoch).toISOString();
  }
}

export function formatMark(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0$/, '');
}

export function formatPercent(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded}%`;
}
