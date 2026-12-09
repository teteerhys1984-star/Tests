import { ORDERED_QUESTIONS, partMarks, questionMarks } from "./data";
import { fmt } from "./grade";
import { SECTION_LABEL, type ExamResult, type FieldResult, type FieldStatus } from "./types";

export const STATUS_LABEL: Record<FieldStatus, string> = {
  correct: "صحيحة",
  partial: "جزئية",
  wrong: "خاطئة",
  blank: "غير مجابة",
};

const TAG_NOTE = {
  type: { wrong: "الخطأ في تحديد النوع" },
  reason: { wrong: "الخطأ في التعليل", partial: "التعليل ناقص" },
  apply: { wrong: "الخطأ في التطبيق" },
} as const;

export function tagNote(tag: "type" | "reason" | "apply" | undefined, status: FieldStatus): string {
  if (!tag) return "";
  const t = TAG_NOTE[tag] as Record<string, string>;
  return t[status] ?? "";
}

function line(s = ""): string {
  return s + "\n";
}

/** يبني تقرير TXT بالعربية: النتيجة والتفاصيل والتفسيرات، دون أي بيانات زمنية أو حقل شعبة. */
export function buildReport(result: ExamResult): string {
  const byId = new Map<string, FieldResult>(result.fields.map((f) => [f.id, f]));
  let out = "";
  out += line("تقرير الاختبار الإلكتروني – اللغة العربية – الصف الخامس الأساسي");
  out += line("=".repeat(60));
  out += line(`اسم الطالب: ${result.name}`);
  out += line(`العلامة: ${fmt(result.earned)} من ${fmt(result.max)}`);
  out += line(`النسبة المئوية: ${fmt(result.percent)}%`);
  out += line(
    `الإجابات: صحيحة ${result.counts.correct} | جزئية ${result.counts.partial} | خاطئة ${result.counts.wrong} | غير مجابة ${result.counts.blank}`,
  );
  out += line();
  out += line("علامات الأقسام:");
  (Object.keys(SECTION_LABEL) as (keyof typeof SECTION_LABEL)[]).forEach((s) => {
    out += line(`- ${SECTION_LABEL[s]}: ${fmt(result.sections[s].earned)} من ${fmt(result.sections[s].max)}`);
  });
  out += line();
  out += line("تنبيه: الإجابات النصية تُصحَّح آلياً بمطابقة الكلمات الدالة والمعنى، ويُنصح بمراجعة المعلم لها.");
  out += line("=".repeat(60));

  ORDERED_QUESTIONS.forEach((q, qi) => {
    const qEarned = q.parts.reduce((s, p) => s + p.fields.reduce((a, f) => a + (byId.get(f.id)?.earned ?? 0), 0), 0);
    out += line();
    out += line(`السؤال ${qi + 1} (${SECTION_LABEL[q.section]}) — ${fmt(qEarned)} من ${fmt(questionMarks(q))}`);
    out += line("-".repeat(60));
    if (q.intro) out += line(q.intro);
    if (q.passage) {
      if (q.passage.kind === "verses") q.passage.verses?.forEach(([a, b]) => (out += line(`   ${a}   ...   ${b}`)));
      else q.passage.lines.forEach((l) => (out += line(`   ${l}`)));
    }
    q.parts.forEach((p) => {
      const pe = p.fields.reduce((a, f) => a + (byId.get(f.id)?.earned ?? 0), 0);
      out += line();
      out += line(`  الفرع (${p.label}) — ${fmt(pe)} من ${fmt(partMarks(p))}`);
      out += line(`  المطلوب: ${p.prompt}`);
      p.fields.forEach((f) => {
        const r = byId.get(f.id);
        if (!r) return;
        const note = tagNote(f.tag, r.status);
        out += line(`   • ${f.label ?? "الإجابة"}`);
        out += line(`     إجابتك: ${r.student || "(لم تُجب)"}`);
        out += line(`     الإجابة النموذجية: ${r.model}`);
        out += line(`     العلامة: ${fmt(r.earned)} من ${fmt(r.marks)} — ${STATUS_LABEL[r.status]}${note ? " — " + note : ""}`);
      });
      out += line(`  نوع الإجابة المرجعية: ${p.key.status === "official" ? "معتمدة (وردت في المستودع)" : "نموذجية مقترحة"}`);
      out += line(`  القاعدة أو الدليل: ${p.key.basis}`);
      out += line(`  التفسير: ${p.key.explanation}`);
      out += line(`  توزيع العلامات: ${p.key.rubric}`);
    });
  });
  out += line();
  out += line("=".repeat(60));
  out += line("للتواصل: المهندس سومر شاهين – الهاتف: 0930215022");
  return out;
}

export function downloadReport(result: ExamResult) {
  const text = "\uFEFF" + buildReport(result);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "arabic-exam-report.txt";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
