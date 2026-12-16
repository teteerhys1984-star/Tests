import katex from "katex";
import { memo, useMemo } from "react";
import { splitMath } from "../lib/tex";

function render(tex: string, display: boolean): string {
  try {
    return katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: "ignore", output: "html", trust: false });
  } catch {
    return "";
  }
}

export const Tex = memo(function Tex({ tex, display = false }: { tex: string; display?: boolean }) {
  const html = useMemo(() => render(tex, display), [tex, display]);
  return display ? (
    <div className="math-block" dir="ltr" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <span className="math-inline" dir="ltr" dangerouslySetInnerHTML={{ __html: html }} />
  );
});

// رموز لاتينية/عددية داخل النص العربي (مثل p = 1 أو 5x − 7) تُعزل باتجاه LTR كي لا ينعكس ترتيبها
const LATIN_RUN =
  /[A-Za-z0-9.^()−×÷=+<>√|-]*[A-Za-z][A-Za-z0-9.^()−×÷=+<>√|-]*(?:\s*[=+−×÷<>-]\s*[A-Za-z0-9.^()−×÷√|-]+)*|\d[\d.]*\s*×\s*10\^-?\d+/g;

function Isolated({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  const re = new RegExp(LATIN_RUN.source, "g");
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      <span key={m.index} dir="ltr" className="ltr-field inline-block">
        {m[0]}
      </span>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

/** نص عربي يحوي تعابير بين $...$ (داخل السطر) أو $$...$$ (منفصلة) */
export const MathText = memo(function MathText({ text, className }: { text: string; className?: string }) {
  const segs = useMemo(() => splitMath(text), [text]);
  const hasBlock = segs.some((s) => s.type === "math" && s.display);
  const Wrapper = hasBlock ? "div" : "span";
  return (
    <Wrapper className={className}>
      {segs.map((s, i) =>
        s.type === "text" ? (
          <span key={i} style={{ whiteSpace: "pre-wrap" }}>
            <Isolated text={s.value} />
          </span>
        ) : (
          <Tex key={i} tex={s.value} display={s.display} />
        ),
      )}
    </Wrapper>
  );
});
