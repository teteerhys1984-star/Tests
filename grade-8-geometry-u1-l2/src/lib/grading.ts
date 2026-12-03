import type {
  AnswerMap,
  AnswerValue,
  FieldScore,
  Part,
  PartScore,
  QuestionScore,
  ExamQuestion,
} from '../data/types';

/** توحيد الحروف العربية لتفادي فروق الإملاء في الإجابات النصية. */
export function normalizeArabic(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

export function toLatinDigits(input: string): string {
  return input
    .split('')
    .map((ch) => {
      const a = ARABIC_DIGITS.indexOf(ch);
      if (a >= 0) return String(a);
      const p = PERSIAN_DIGITS.indexOf(ch);
      if (p >= 0) return String(p);
      return ch;
    })
    .join('');
}

/**
 * قراءة عدد من إدخال الطالب: يقبل الأرقام العربية، والفاصلة العشرية،
 * والكسور مثل 13/2، ويتجاهل الوحدات (cm، سم، °).
 */
export function parseNumeric(raw: string): number | null {
  if (!raw) return null;
  let text = toLatinDigits(raw)
    .replace(/٫/g, '.')
    .replace(/[،,]/g, '.')
    .replace(/[٠-٩]/g, '')
    .replace(/\s+/g, '');
  if (!text) return null;
  const fraction = /^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/.exec(text);
  if (fraction) {
    const a = Number(fraction[1]);
    const b = Number(fraction[2]);
    if (!Number.isFinite(a) || !Number.isFinite(b) || b === 0) return null;
    return a / b;
  }
  const match = /-?\d+(?:\.\d+)?/.exec(text.replace(/٫/g, '.'));
  if (!match) return null;
  const value = Number(match[0]);
  return Number.isFinite(value) ? value : null;
}

export function formatNumber(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return String(rounded).replace('.', '.');
}

export function keywordHits(
  answer: string,
  groups: { label: string; any: string[]; weight: number }[],
): { label: string; found: boolean; weight: number }[] {
  const text = normalizeArabic(answer);
  return groups.map((g) => ({
    label: g.label,
    weight: g.weight,
    found: g.any.some((variant) => {
      const v = normalizeArabic(variant);
      if (!v) return false;
      if (/^[a-z]{1,3}$/.test(v)) {
        // رموز لاتينية قصيرة مثل AC: مطابقة ككلمة مستقلة
        return new RegExp(`(^|[^a-z])${v}([^a-z]|$)`, 'i').test(text);
      }
      return text.includes(v);
    }),
  }));
}

function cap(value: number, max: number): number {
  return Math.max(0, Math.min(max, Math.round(value * 100) / 100));
}

export function partIsAnswered(part: Part, answer?: AnswerValue): boolean {
  if (!answer) return false;
  switch (part.kind) {
    case 'mcq':
      return answer.kind === 'choice' && answer.value !== '';
    case 'multi':
      return answer.kind === 'multi' && answer.values.length > 0;
    case 'numeric':
      return (
        answer.kind === 'numeric' &&
        part.fields.some((f) => (answer.values[f.id] ?? '').trim() !== '')
      );
    case 'boolean':
      return (
        answer.kind === 'boolean' &&
        (answer.value !== '' || answer.justification.trim() !== '')
      );
    case 'matching':
      return answer.kind === 'matching' && Object.values(answer.values).some((v) => v !== '');
    case 'proof':
      return answer.kind === 'proof' && Object.values(answer.values).some((v) => v !== '');
    case 'text':
      return answer.kind === 'text' && answer.value.trim() !== '';
    default:
      return false;
  }
}

export function gradePart(part: Part, answer?: AnswerValue): PartScore {
  const fields: FieldScore[] = [];
  let earned = 0;

  if (part.kind === 'mcq') {
    const value = answer?.kind === 'choice' ? answer.value : '';
    const correctText = part.options.find((o) => o.id === part.correct)?.text ?? '';
    const studentText = part.options.find((o) => o.id === value)?.text ?? '—';
    const ok = value === part.correct;
    earned = ok ? part.marks : 0;
    fields.push({
      label: 'الاختيار',
      student: studentText,
      correct: correctText,
      earned,
      possible: part.marks,
    });
  } else if (part.kind === 'multi') {
    const values = answer?.kind === 'multi' ? answer.values : [];
    const share = part.marks / part.correct.length;
    part.correct.forEach((id) => {
      const picked = values.includes(id);
      const text = part.options.find((o) => o.id === id)?.text ?? '';
      if (picked) earned += share;
      fields.push({
        label: 'خيار صحيح',
        student: picked ? 'محدد' : 'غير محدد',
        correct: text,
        earned: picked ? share : 0,
        possible: share,
      });
    });
    values
      .filter((v) => !part.correct.includes(v))
      .forEach((v) => {
        earned -= share / 2;
        fields.push({
          label: 'خيار خاطئ',
          student: part.options.find((o) => o.id === v)?.text ?? '',
          correct: 'لا ينبغي اختياره',
          earned: -share / 2,
          possible: 0,
        });
      });
    earned = cap(earned, part.marks);
  } else if (part.kind === 'numeric') {
    const values = answer?.kind === 'numeric' ? answer.values : {};
    part.fields.forEach((field) => {
      const raw = (values[field.id] ?? '').trim();
      const parsed = parseNumeric(raw);
      const tol = field.tolerance ?? 0.01;
      const ok = parsed !== null && Math.abs(parsed - field.answer) <= tol;
      const got = ok ? field.marks : 0;
      earned += got;
      fields.push({
        label: field.label + (field.unit ? ` (${field.unit})` : ''),
        student: raw === '' ? '—' : raw,
        correct: `${formatNumber(field.answer)}${field.unit ? ' ' + field.unit : ''}`,
        earned: got,
        possible: field.marks,
      });
    });
  } else if (part.kind === 'boolean') {
    const value = answer?.kind === 'boolean' ? answer.value : '';
    const justification = answer?.kind === 'boolean' ? answer.justification : '';
    const ok = value === (part.correct ? 'true' : 'false');
    const choiceEarned = ok ? part.choiceMarks : 0;
    earned += choiceEarned;
    fields.push({
      label: 'الحكم',
      student: value === '' ? '—' : value === 'true' ? 'صح' : 'خطأ',
      correct: part.correct ? 'صح' : 'خطأ',
      earned: choiceEarned,
      possible: part.choiceMarks,
    });
    if (part.justificationMarks > 0) {
      const hits = keywordHits(justification, part.keywords);
      const weightSum = hits.reduce((s, h) => s + (h.found ? h.weight : 0), 0);
      const totalWeight = part.keywords.reduce((s, k) => s + k.weight, 0) || 1;
      const jEarned = cap((weightSum / totalWeight) * part.justificationMarks, part.justificationMarks);
      earned += jEarned;
      fields.push({
        label: 'التعليل',
        student: justification.trim() === '' ? '—' : justification.trim(),
        correct: part.model,
        earned: jEarned,
        possible: part.justificationMarks,
      });
    }
  } else if (part.kind === 'matching') {
    const values = answer?.kind === 'matching' ? answer.values : {};
    const share = part.marks / part.left.length;
    part.left.forEach((left) => {
      const chosen = values[left.id] ?? '';
      const ok = chosen === part.correct[left.id];
      const rightText = part.right.find((r) => r.id === part.correct[left.id])?.text ?? '';
      const chosenText = part.right.find((r) => r.id === chosen)?.text ?? '—';
      if (ok) earned += share;
      fields.push({
        label: left.text,
        student: chosenText,
        correct: rightText,
        earned: ok ? share : 0,
        possible: share,
      });
    });
    earned = cap(earned, part.marks);
  } else if (part.kind === 'proof') {
    const values = answer?.kind === 'proof' ? answer.values : {};
    const share = part.marks / part.rows.length;
    part.rows.forEach((row) => {
      const chosen = values[row.id] ?? '';
      const ok = chosen === row.correct;
      const correctText = row.options.find((o) => o.id === row.correct)?.text ?? '';
      const chosenText = row.options.find((o) => o.id === chosen)?.text ?? '—';
      if (ok) earned += share;
      fields.push({
        label: `الخطوة: ${row.prefix}`,
        student: chosenText,
        correct: correctText,
        earned: ok ? share : 0,
        possible: share,
      });
    });
    earned = cap(earned, part.marks);
  } else {
    const value = answer?.kind === 'text' ? answer.value : '';
    const hits = keywordHits(value, part.keywords);
    const weightSum = hits.reduce((s, h) => s + (h.found ? h.weight : 0), 0);
    const totalWeight = part.keywords.reduce((s, k) => s + k.weight, 0) || 1;
    earned = cap((weightSum / totalWeight) * part.marks, part.marks);
    fields.push({
      label: 'الإجابة',
      student: value.trim() === '' ? '—' : value.trim(),
      correct: part.model,
      earned,
      possible: part.marks,
    });
    hits.forEach((h) => {
      fields.push({
        label: `عنصر: ${h.label}`,
        student: h.found ? 'موجود' : 'غير موجود',
        correct: 'مطلوب',
        earned: 0,
        possible: 0,
      });
    });
  }

  return {
    partId: part.id,
    earned: cap(earned, part.marks),
    possible: part.marks,
    answered: partIsAnswered(part, answer),
    fields,
  };
}

export function gradeQuestion(question: ExamQuestion, answers: AnswerMap): QuestionScore {
  const parts = question.parts.map((p) => gradePart(p, answers[p.id]));
  return {
    questionId: question.id,
    earned: Math.round(parts.reduce((s, p) => s + p.earned, 0) * 100) / 100,
    possible: question.marks,
    parts,
  };
}

export function gradeExam(questions: ExamQuestion[], answers: AnswerMap): QuestionScore[] {
  return questions.map((q) => gradeQuestion(q, answers));
}

export function summarize(questions: ExamQuestion[], scores: QuestionScore[]) {
  const total = questions.reduce((s, q) => s + q.marks, 0);
  const score = Math.round(scores.reduce((s, q) => s + q.earned, 0) * 100) / 100;
  let correctParts = 0;
  let wrongParts = 0;
  let unansweredParts = 0;
  scores.forEach((q) => {
    q.parts.forEach((p) => {
      if (!p.answered) unansweredParts += 1;
      else if (p.earned >= p.possible - 1e-9) correctParts += 1;
      else wrongParts += 1;
    });
  });
  return {
    score,
    total,
    percent: Math.round((score / total) * 1000) / 10,
    correctParts,
    wrongParts,
    unansweredParts,
  };
}

/** الوصف المختصر لإجابة الطالب في صفحة النتائج والتقرير. */
export function describeAnswer(part: Part, answer?: AnswerValue): string {
  if (!answer) return 'لم تُجب';
  switch (part.kind) {
    case 'mcq': {
      if (answer.kind !== 'choice' || !answer.value) return 'لم تُجب';
      return part.options.find((o) => o.id === answer.value)?.text ?? '—';
    }
    case 'multi': {
      if (answer.kind !== 'multi' || answer.values.length === 0) return 'لم تُجب';
      return answer.values
        .map((v) => part.options.find((o) => o.id === v)?.text ?? '')
        .filter(Boolean)
        .join('، ');
    }
    case 'numeric': {
      if (answer.kind !== 'numeric') return 'لم تُجب';
      const entries = part.fields
        .map((f) => {
          const v = (answer.values[f.id] ?? '').trim();
          return v ? `${f.label}: ${v}` : null;
        })
        .filter(Boolean);
      return entries.length ? entries.join(' — ') : 'لم تُجب';
    }
    case 'boolean': {
      if (answer.kind !== 'boolean') return 'لم تُجب';
      const choice = answer.value === 'true' ? 'صح' : answer.value === 'false' ? 'خطأ' : '';
      const just = answer.justification.trim();
      if (!choice && !just) return 'لم تُجب';
      return `${choice || 'دون حكم'}${just ? ` — التعليل: ${just}` : ''}`;
    }
    case 'matching': {
      if (answer.kind !== 'matching') return 'لم تُجب';
      const entries = part.left
        .map((l) => {
          const chosen = answer.values[l.id];
          if (!chosen) return null;
          const text = part.right.find((r) => r.id === chosen)?.text ?? '';
          return `${l.text} ← ${text}`;
        })
        .filter(Boolean);
      return entries.length ? entries.join('، ') : 'لم تُجب';
    }
    case 'proof': {
      if (answer.kind !== 'proof') return 'لم تُجب';
      const entries = part.rows
        .map((r) => {
          const chosen = answer.values[r.id];
          if (!chosen) return null;
          return r.options.find((o) => o.id === chosen)?.text ?? '';
        })
        .filter(Boolean);
      return entries.length ? entries.join(' ← ') : 'لم تُجب';
    }
    case 'text': {
      if (answer.kind !== 'text') return 'لم تُجب';
      return answer.value.trim() || 'لم تُجب';
    }
    default:
      return 'لم تُجب';
  }
}

/** الإجابة النموذجية المختصرة للعرض في صفحة النتائج. */
export function modelAnswer(part: Part): string {
  switch (part.kind) {
    case 'mcq':
      return part.options.find((o) => o.id === part.correct)?.text ?? '';
    case 'multi':
      return part.correct
        .map((id) => part.options.find((o) => o.id === id)?.text ?? '')
        .join('، ');
    case 'numeric':
      return part.fields
        .map((f) => `${f.label} = ${formatNumber(f.answer)}${f.unit ? ' ' + f.unit : ''}`)
        .join('، ');
    case 'boolean':
      return `${part.correct ? 'صح' : 'خطأ'} — ${part.model}`;
    case 'matching':
      return part.left
        .map(
          (l) =>
            `${l.text} ← ${part.right.find((r) => r.id === part.correct[l.id])?.text ?? ''}`,
        )
        .join('، ');
    case 'proof':
      return part.rows
        .map((r) => r.options.find((o) => o.id === r.correct)?.text ?? '')
        .join(' ← ');
    case 'text':
      return part.model;
    default:
      return '';
  }
}
