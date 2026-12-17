import { QUESTIONS } from "@/exam/data";
import { LETTERS } from "@/exam/types";
import { computeScore, type Answers } from "./scoring";

const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
const SUB: Record<string, string> = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };
const conv = (s: string, m: Record<string, string>) => (/^\d+$/.test(s) ? s.replace(/\d/g, (d) => m[d]) : null);

function texToPlain(t: string): string {
  let x = t;
  x = x.replace(/\{\}\^\{([^}]*)\}_\{([^}]*)\}\\mathrm\{([^}]*)\}/g, (_m, a: string, z: string, sy: string) => {
    const sa = conv(a, SUP);
    const sz = conv(z, SUB);
    return sa && sz ? `${sa}${sz}${sy}` : `^${a}_${z}${sy}`;
  });
  x = x.replace(/\\dfrac\{([^}]*)\}\{([^}]*)\}/g, "$1/$2");
  x = x.replace(/\\mathrm\{([^}]*)\}/g, "$1").replace(/\\q?quad/g, "    ").replace(/\\,/g, " ");
  return x.trim();
}

/** يحوّل النص الغني (مع صيغ LaTeX) إلى نص عادي لتقرير TXT */
export function plain(s: string): string {
  return s.replace(/\$\$([\s\S]+?)\$\$/g, (_m, t: string) => ` ${texToPlain(t)} `).replace(/\$([^$]+?)\$/g, (_m, t: string) => texToPlain(t));
}

export function buildReport(name: string, answers: Answers): string {
  const sc = computeScore(answers);
  const L: string[] = [];
  const hr = "=".repeat(60);
  const thin = "-".repeat(60);
  L.push(hr);
  L.push("اختبار الكيمياء – الصف السابع – الوحدة الرابعة – الدرس الأول: الذرّة");
  L.push("تقرير نتيجة الطالب");
  L.push(hr);
  L.push(`اسم الطالب: ${name}`);
  L.push(`العلامة: ${sc.total} من ${sc.max}`);
  L.push(`النسبة المئوية: ${sc.percent}%`);
  L.push(`الإجابات الصحيحة: ${sc.correct}`);
  L.push(`الإجابات الخاطئة: ${sc.wrong}`);
  L.push(`الفروع غير المجابة: ${sc.unanswered}`);
  L.push("");

  for (const q of QUESTIONS) {
    L.push(hr);
    L.push(`السؤال ${q.id}`);
    if (q.stem) L.push(plain(q.stem));
    L.push(hr);
    for (const b of q.branches) {
      const r = sc.branches.find((x) => x.id === b.id)!;
      L.push(`الفرع ${q.id}.${b.b}  (العلامة: ${b.marks})`);
      L.push(plain(b.prompt));
      b.options.forEach((o, i) => L.push(`  ${LETTERS[i]}) ${plain(o.text)}`));
      L.push(`إجابة الطالب: ${r.chosen === null ? "لم يجب" : LETTERS[r.chosen]}`);
      L.push(`الإجابة الصحيحة: ${LETTERS[b.correct]}`);
      L.push(`النتيجة: ${r.status === "correct" ? "صحيحة" : r.status === "wrong" ? "خاطئة" : "غير مجابة"}  —  العلامة المحصّلة: ${r.earned} من ${b.marks}`);
      L.push(`التفسير العلمي: ${plain(b.explain)}`);
      L.push(`سبب صحة الخيار ${LETTERS[b.correct]}: ${plain(b.options[b.correct].why)}`);
      b.options.forEach((o, i) => {
        if (i !== b.correct) L.push(`سبب خطأ الخيار ${LETTERS[i]}: ${plain(o.why)}`);
      });
      L.push(thin);
    }
  }
  return L.join("\n");
}

export function reportFileName(name: string): string {
  const safe = name.replace(/[\\/:*?"<>|\r\n\t]+/g, " ").replace(/\s+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "طالب";
  return `تقرير-اختبار-الكيمياء-${safe}.txt`;
}

export function downloadReport(name: string, answers: Answers) {
  const text = "\uFEFF" + buildReport(name, answers);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = reportFileName(name);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
