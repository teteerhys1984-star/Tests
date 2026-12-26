import type { Branch } from '../src/exam/types';

/** الإجابة النموذجية لفرع (تنال الدرجة الكاملة) — تُستعمل في اختبارات التصحيح والإرسال. */
export function modelAnswerFor(b: Branch): string[] {
  const s = b.spec;
  switch (s.k) {
    case 'mcq':
      return [String(s.ans)];
    case 'multi':
      return [s.ans.join(',')];
    case 'tfs':
      return s.items.map((i) => (i.ans ? 'T' : 'F'));
    case 'tfj':
      return [s.ans ? 'T' : 'F', String(s.why)];
    case 'blanks':
      return s.fields.map((f) => f.ans);
    case 'match':
      return s.ans.map(String);
    case 'order':
      return s.ans.map(String);
  }
}
