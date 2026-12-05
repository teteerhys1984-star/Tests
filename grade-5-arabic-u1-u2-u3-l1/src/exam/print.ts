/**
 * طباعة وثائق الاختبار — نسخة من دوال الطباعة في المصدر (printExam / printKeys /
 * printAttempt) بالمحتوى نفسه، مع استخدام عنصر #printRoot وإخفاء بقية الصفحة
 * عبر قواعد @media print الموجودة في exam.css الأصلية.
 *
 * لا تتضمن نسخة الاختبار الفارغة أي إجابة أو تلميح.
 */
import type { Answers, Branch, Question, Stimulus } from "./types";
import { BRANCH_LETTERS, KEY_STATUS, OPT_LETTERS, SECTIONS } from "./types";
import { answerText, computeResults, keyText, stripTags, type ManualScores } from "./grading";
import { buildReport, type AttemptMeta } from "./report";

function printHTML(html: string): void {
  const root = document.getElementById("printRoot");
  if (!root) return;
  root.innerHTML = html;
  window.print();
}

function esc(s: string): string {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function stimulusPrint(st: Stimulus | null): string {
  if (!st) return "";
  return (
    '<div style="border:1px solid #ccc;border-radius:8px;padding:8px 12px;margin:6px 0">' +
    '<div class="p-note">' +
    esc(st.label) +
    "</div>" +
    st.blocks
      .map((bl) =>
        bl.kind === "passage"
          ? (bl.title ? "<h3>" + esc(bl.title) + "</h3>" : "") +
            bl.paragraphs.map((p) => '<p style="margin:4px 0">' + esc(p) + "</p>").join("")
          : '<div class="p-verse">' +
            (bl.title ? '<div class="p-note">' + esc(bl.title) + "</div>" : "") +
            bl.verses.map((v) => "<div>" + esc(v[0]) + " ✦ " + esc(v[1]) + "</div>").join("") +
            (bl.poet ? '<div class="p-note">' + esc(bl.poet) + "</div>" : "") +
            "</div>",
      )
      .join("") +
    "</div>"
  );
}

function branchPrintBody(b: Branch): string {
  switch (b.type) {
    case "mcq":
      return "<div>" + b.options.map((o, i) => OPT_LETTERS[i] + ") " + esc(o)).join(" &nbsp;·&nbsp; ") + "</div>";
    case "wordpick":
      return "<div>الكلمات: " + b.words.map((w) => esc(w)).join(" · ") + "</div>";
    case "tf":
      return (
        "<div>( &nbsp; ) صح &nbsp;&nbsp; ( &nbsp; ) خطأ" +
        (!b.isTrue ? " — التصحيح: " + b.fixes.map((f, i) => OPT_LETTERS[i] + ") " + esc(f)).join(" · ") : "") +
        "</div>"
      );
    case "classify":
      return (
        "<table><tr><th>العنصر</th>" +
        b.categories.map((c) => "<th>" + esc(c) + "</th>").join("") +
        "</tr>" +
        b.items
          .map(
            (it) =>
              "<tr><td>" + esc(it.text) + "</td>" + b.categories.map(() => "<td>&nbsp;</td>").join("") + "</tr>",
          )
          .join("") +
        "</table>"
      );
    case "slots":
      return (
        "<div>" +
        b.slots.map((sl) => esc(sl.label) + ": ____________").join(" · ") +
        " — من كلمات: " +
        b.bank.map((w) => esc(w)).join(" · ") +
        "</div>"
      );
    case "fill":
      return '<div class="p-line"></div>';
    default:
      return '<div class="p-line"></div><div class="p-line"></div>';
  }
}

/** طباعة نسخة الاختبار الفارغة. */
export function printExamDoc(questions: Question[]): void {
  const total = questions.reduce((s, q) => s + q.branches.reduce((x, b) => x + b.marks, 0), 0);
  const manual = questions.reduce(
    (s, q) => s + q.branches.filter((b) => b.keyStatus === "manual").reduce((x, b) => x + b.marks, 0),
    0,
  );
  let html =
    '<h1>اختبار اللغة العربية – الصف الخامس الأساسي</h1><div class="p-meta">الاسم: ______________________ · الزمن: 40 دقيقة · العلامة الكلية: ' +
    total +
    " (" +
    (total - manual) +
    " آلية + " +
    manual +
    " تصحيح يدوي) · عدد الأسئلة: " +
    questions.length +
    "</div>";
  html += questions
    .map(
      (q, qi) =>
        '<div class="p-q"><h2>السؤال ' +
        (qi + 1) +
        " [" +
        SECTIONS[q.section].label +
        "] — " +
        esc(q.title) +
        " (" +
        q.branches.reduce((s, b) => s + b.marks, 0) +
        " علامات)</h2>" +
        stimulusPrint(q.stimulus) +
        q.branches
          .map(
            (b, bi) =>
              '<div style="margin:7px 0"><b>(' +
              BRANCH_LETTERS[bi] +
              ") [" +
              b.marks +
              " علامة]</b> " +
              b.prompt +
              branchPrintBody(b) +
              "</div>",
          )
          .join("") +
        "</div>",
    )
    .join("");
  html += '<div class="p-note">إعداد: المهندس سومر شاهين — 0930215022 · المصدر: مستودع Interactive-arabic-grade5</div>';
  printHTML(html);
}

/** طباعة الإجابات النموذجية (للمعلم). */
export function printKeysDoc(questions: Question[]): void {
  const total = questions.reduce((s, q) => s + q.branches.reduce((x, b) => x + b.marks, 0), 0);
  const manual = questions.reduce(
    (s, q) => s + q.branches.filter((b) => b.keyStatus === "manual").reduce((x, b) => x + b.marks, 0),
    0,
  );
  let html =
    '<h1>الإجابات النموذجية ومعايير التصحيح — اختبار اللغة العربية للصف الخامس</h1><div class="p-meta">نسخة المعلم · العلامة الكلية ' +
    total +
    " (" +
    (total - manual) +
    " آلية + " +
    manual +
    ' يدوي) · تنبيه: دروس «العلماء الصغار» و«بالعلم ترقى» بلا مفتاح رسمي معتمد؛ مفاتيحها مقترحة من المنصة والفرع 4/ب يُصحح يدويًا.</div>';
  html += questions
    .map(
      (q, qi) =>
        '<div class="p-q"><h2>السؤال ' +
        (qi + 1) +
        " [" +
        SECTIONS[q.section].label +
        "] — " +
        esc(q.title) +
        '</h2><div class="p-note">المرجع: ' +
        esc(q.refText) +
        "</div>" +
        q.branches
          .map(
            (b, bi) =>
              '<div style="margin:6px 0"><b>(' +
              BRANCH_LETTERS[bi] +
              ") [" +
              b.marks +
              " علامة — " +
              KEY_STATUS[b.keyStatus].label +
              "]</b> " +
              b.prompt +
              "<div><b>الإجابة:</b> " +
              esc(keyText(b)) +
              "</div>" +
              "<div><b>القاعدة:</b> " +
              esc(b.rule) +
              " — <b>التفسير:</b> " +
              esc(b.explain) +
              "</div>" +
              (b.keyNote ? '<div class="p-note">' + esc(b.keyNote) + "</div>" : "") +
              "</div>",
          )
          .join("") +
        "</div>",
    )
    .join("");
  printHTML(html);
}

/** طباعة تقرير محاولة طالب. */
export function printAttemptDoc(
  questions: Question[],
  answers: Answers,
  manualScores: ManualScores,
  meta: AttemptMeta,
): void {
  // نعيد استخدام محرّك التصحيح والتقرير نفسيهما دون أي منطق جديد
  const res = computeResults(questions, answers, manualScores);
  const text = buildReport(answers, res, meta);
  let html =
    '<h1>تقرير نتيجة — اختبار اللغة العربية للصف الخامس</h1><div class="p-meta">الطالب: ' +
    esc(meta.studentName) +
    " · التاريخ: <span class=\"num\">" +
    new Date(meta.startAt).toLocaleString("en-GB") +
    "</span> · الحالة: " +
    (res.finalized ? "نهائية" : "أولية – بانتظار التصحيح اليدوي") +
    "</div>" +
    "<table><tr><th>العلامة الآلية</th><th>اليدوي</th><th>" +
    (res.finalized ? "النهائية" : "النسبة الأولية") +
    '</th></tr><tr><td class="num">' +
    res.autoEarned +
    " / " +
    res.autoMax +
    '</td><td class="num">' +
    (res.pending ? "معلّق (" + res.manualMax + ")" : res.manualEarned + " / " + res.manualMax) +
    '</td><td class="num">' +
    (res.finalized ? res.totalEarned + " / " + res.totalMax : res.percent + "%") +
    "</td></tr></table>";
  html += res.per
    .map(
      (p, qi) =>
        '<div class="p-q"><h3>السؤال ' +
        (qi + 1) +
        ": " +
        esc(p.q.title) +
        ' — <span class="num">' +
        p.earned +
        " / " +
        p.max +
        "</span></h3>" +
        p.branches
          .map(
            ({ branch: b, grade: g }, bi) =>
              '<div style="margin:4px 0"><b>(' +
              BRANCH_LETTERS[bi] +
              ")</b> " +
              stripTags(b.prompt) +
              "<div>إجابة الطالب: " +
              esc(answerText(b, answers[b.id])) +
              "</div><div>" +
              (b.keyStatus === "official" ? "المعتمدة" : "المقترحة") +
              ": " +
              esc(keyText(b)) +
              ' — العلامة: <span class="num">' +
              (g.status === "pending" ? "بانتظار التصحيح" : g.earned + " / " + b.marks) +
              "</span></div></div>",
          )
          .join("") +
        "</div>",
    )
    .join("");
  html += '<div class="p-note">إعداد: المهندس سومر شاهين — 0930215022</div>';
  void text;
  printHTML(html);
}
