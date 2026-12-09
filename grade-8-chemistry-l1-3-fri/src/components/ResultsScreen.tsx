import type { ExamGrade, BranchGrade } from "@/lib/scoring";
import type { SendStatus } from "@/lib/submit";
import { Rich } from "@/lib/rich";
import { Figure } from "./Figures";
import { ContactBar } from "./ContactBar";
import { QUESTION_BY_ID } from "@/data/questions";

interface Props {
  name: string;
  grade: ExamGrade;
  onDownload: () => void;
  onRestart: () => void;
  sendStatus: SendStatus;
  onResend: () => void;
}

function SendBanner({ status, onResend }: { status: SendStatus; onResend: () => void }) {
  if (status === "idle") return null;
  const details = {
    sending: { text: "جارٍ إرسال النتيجة بانتظار تأكيد الخادم…", cls: "border-amber/50 bg-amber/10 text-[#7A5A1E]" },
    success: { text: "أكّد الخادم استلام النتيجة.", cls: "border-teal/50 bg-teal/10 text-[#2F7A76]" },
    failed: { text: "لم يصل تأكيد استلام النتيجة. احتفظ بتقرير TXT أو أعد الإرسال.", cls: "border-[#B4462F]/40 bg-[#B4462F]/8 text-[#B4462F]" },
  }[status];
  return (
    <div className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-[14px] ${details.cls}`} role="status" aria-live="polite" data-send-status={status}>
      <p>{details.text}</p>
      {status === "failed" && (
        <button
          type="button"
          onClick={onResend}
          className="rounded-[10px] border border-current bg-card px-4 py-2 text-[13.5px] font-600"
        >
          إعادة إرسال النتيجة
        </button>
      )}
    </div>
  );
}

export function ResultsScreen({ name, grade, onDownload, onRestart, sendStatus, onResend }: Props) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="no-print border-b border-line bg-card">
        <div className="mx-auto flex max-w-[1080px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <span
            className="font-mono text-[14px] font-600 tracking-tight text-ink sm:text-[15px]"
            dir="ltr"
            style={{ direction: "ltr", unicodeBidi: "isolate" }}
          >
            Grade 8 Chemistry L1-3-FRI
          </span>
          <span className="micro text-muted">Results</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1080px] px-4 py-6 sm:px-6 lg:py-9">
        {/* ================= لوحة النتيجة ================= */}
        <section className="overflow-hidden rounded-2xl border border-line">
          <div
            className="px-5 py-6 sm:px-7"
            style={{ background: "linear-gradient(135deg, #24476A 0%, #1B3450 100%)" }}
          >
            <p className="micro text-white/60">Final Score</p>
            <div className="mt-2 flex flex-wrap items-end gap-x-8 gap-y-4">
              <div>
                <h1 className="text-[20px] font-600 text-white sm:text-[24px]">{name}</h1>
                <p className="mt-1 text-[13px] text-white/70">نتيجة الاختبار بعد التسليم</p>
              </div>
              <div className="flex items-baseline gap-2" dir="ltr" style={{ direction: "ltr", unicodeBidi: "isolate" }}>
                <span className="tnum font-mono text-[clamp(2.4rem,8vw,3.6rem)] font-700 leading-none text-white">
                  {grade.obtained}
                </span>
                <span className="font-mono text-[20px] text-white/60">/ {grade.max}</span>
              </div>
              <div className="rounded-xl border border-white/20 bg-white/10 px-4 py-2">
                <span className="tnum font-mono text-[22px] font-600 text-amber">{grade.percent}%</span>
              </div>
            </div>

            {/* شريط الدرجات */}
            <div className="mt-5 flex h-2 w-full overflow-hidden rounded-full bg-white/15">
              <div className="bg-teal" style={{ width: `${(grade.correct / grade.max) * 100}%` }} />
              <div className="bg-amber" style={{ width: `${(grade.partial / grade.max) * 100}%` }} />
            </div>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[12.5px] text-white/70">
              <span>جميع البيانات من إجاباتك بعد التسليم</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-4">
            {[
              { k: "فروع صحيحة", v: grade.correct, tone: "text-[#2F7A76]" },
              { k: "فروع جزئية", v: grade.partial, tone: "text-amber" },
              { k: "فروع خاطئة", v: grade.wrong, tone: "text-[#B4462F]" },
              { k: "غير مجاب", v: grade.unanswered, tone: "text-muted" },
            ].map((s) => (
              <div key={s.k} className="bg-card px-4 py-4 text-center">
                <div className={`tnum font-mono text-2xl font-600 ${s.tone}`}>{s.v}</div>
                <div className="mt-1 text-[12.5px] text-muted">{s.k}</div>
              </div>
            ))}
          </div>
        </section>

        <SendBanner status={sendStatus} onResend={onResend} />

        {/* ================= أزرار ================= */}
        <div className="no-print mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onDownload}
            className="flex items-center gap-2 rounded-[10px] bg-ink px-5 py-2.5 text-[14.5px] font-600 text-white transition-colors hover:bg-inkdeep"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            تنزيل التقرير (TXT)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-[10px] border border-line bg-card px-5 py-2.5 text-[14.5px] font-600 text-body transition-colors hover:border-azure"
          >
            طباعة النتيجة
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="rounded-[10px] border border-line bg-card px-5 py-2.5 text-[14.5px] font-600 text-body transition-colors hover:border-azure"
          >
            اختبار جديد
          </button>
        </div>

        {/* ================= مراجعة كل سؤال ================= */}
        <div className="mt-7 flex items-center gap-3">
          <span className="h-px flex-1 bg-line" />
          <span className="micro text-muted">Question-by-question review</span>
          <span className="h-px flex-1 bg-line" />
        </div>

        <div className="mt-5 space-y-5">
          {grade.questions.map((q) => {
            return (
              <article key={q.question.id} className="card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-paper2 px-4 py-3 sm:px-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-md bg-ink font-mono text-[13px] font-600 text-white">
                      {String(q.index).padStart(2, "0")}
                    </span>
                    <span className="text-[13px] text-muted">مراجعة الفروع بعد التسليم</span>
                  </div>
                  <span className="tnum font-mono text-[14px] font-600 text-ink">
                    {q.obtained} / {q.max}
                  </span>
                </div>

                {q.question.stimulus && (
                  <div className="border-b border-line px-4 py-3.5 text-[15.5px] font-600 leading-8 sm:px-5">
                    <Rich text={q.question.stimulus} />
                  </div>
                )}

                {q.question.figure && (
                  <div className="px-4 pt-4 sm:px-5">
                    <Figure id={q.question.figure} />
                  </div>
                )}

                <div className="divide-y divide-line">
                  {q.question.branches.map((b, i) => (
                    <ReviewRow
                      key={b.id}
                      branch={q.branches[i]}
                      prompt={b.prompt}
                      meta={`${q.index}.${i + 1}`}
                      objective={b.objective}
                      figure={b.figure}
                    />
                  ))}
                </div>
              </article>
            );
          })}
        </div>

        <div className="no-print mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onDownload}
            className="rounded-[10px] bg-ink px-5 py-2.5 text-[14.5px] font-600 text-white transition-colors hover:bg-inkdeep"
          >
            تنزيل التقرير (TXT)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-[10px] border border-line bg-card px-5 py-2.5 text-[14.5px] font-600 text-body transition-colors hover:border-azure"
          >
            طباعة
          </button>
        </div>

        <p className="mt-6 border-t border-line pt-4 text-[12.5px] leading-6 text-muted">
          لا يتضمّن هذا التقرير أي بيانات زمنية ولا حقل شعبة، ولا يظهر قبل التسليم.
        </p>
      </main>

      <ContactBar />
    </div>
  );
}

function ReviewRow({
  branch,
  prompt,
  meta,
  objective,
  figure,
}: {
  branch: BranchGrade;
  prompt: string;
  meta: string;
  objective: string;
  figure?: string;
}) {
  const state = branch.unanswered ? "لم يُجب" : branch.correct ? "صحيحة" : branch.partial ? "جزئية" : "خاطئة";
  const tone = branch.unanswered
    ? "border-line bg-paper2 text-muted"
    : branch.correct
      ? "border-teal/50 bg-teal/10 text-[#2F7A76]"
      : branch.partial
        ? "border-amber/60 bg-amber/12 text-[#8A6520]"
        : "border-[#B4462F]/40 bg-[#B4462F]/8 text-[#B4462F]";

  return (
    <section className="px-4 py-4 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[12.5px] font-600 tnum text-ink">فرع {meta}</span>
        <span className="flex items-center gap-2">
          <span className={`rounded-full border px-2.5 py-0.5 text-[12px] font-600 ${tone}`}>{state}</span>
          <span className="tnum font-mono text-[13px] font-600 text-ink">
            {branch.obtained} / {branch.max}
          </span>
        </span>
      </div>

      <p className="mt-2 text-[15.5px] leading-8 text-body">
        <Rich text={prompt} />
      </p>

      {figure && (
        <div className="mt-3 max-w-[280px]">
          <Figure id={figure} />
        </div>
      )}

      <div className="mt-3 grid gap-2.5 lg:grid-cols-2">
        <div className="rounded-xl border border-line bg-paper2 p-3">
          <div className="micro mb-1.5 text-muted">إجابة الطالب</div>
          <div className="text-[14.5px] leading-7 text-body">
            <Rich text={branch.student} />
          </div>
        </div>
        <div className="rounded-xl border border-teal/40 bg-teal/6 p-3">
          <div className="micro mb-1.5 text-[#2F7A76]">الإجابة الصحيحة</div>
          <div className="text-[14.5px] leading-7 text-body">
            <Rich text={branch.model} />
          </div>
        </div>
      </div>

      {branch.step && (
        <p className="mt-2.5 rounded-lg border border-line bg-card px-3 py-2 text-[13.5px] text-muted">
          <span className="font-600 text-ink">خطوات الحساب: </span>
          <span className="tnum">{branch.step}</span>
        </p>
      )}

      <div className="mt-2.5 rounded-xl border border-line bg-card p-3">
        <div className="micro mb-1.5 text-ink">التفسير العلمي</div>
        <p className="text-[14.5px] leading-7 text-body">
          <Rich text={branchExplanation(branch.id)} />
        </p>
      </div>

      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[12.5px] text-muted">
        <span>الهدف التعليمي: {objective}</span>
      </div>
    </section>
  );
}

function branchExplanation(branchId: string): string {
  for (const q of Object.values(QUESTION_BY_ID)) {
    const b = q.branches.find((x) => x.id === branchId);
    if (b && "explanation" in b) return b.explanation;
  }
  return "";
}
