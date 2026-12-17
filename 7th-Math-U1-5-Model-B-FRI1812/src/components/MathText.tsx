import katex from "katex";
import { Fragment, useMemo } from "react";

interface Segment {
  kind: "text" | "math";
  value: string;
  display?: boolean;
}

function renderTex(tex: string, displayMode = false) {
  try {
    return katex.renderToString(tex, {
      displayMode,
      output: "htmlAndMathml",
      throwOnError: true,
      strict: "ignore",
      trust: false,
    });
  } catch {
    return "";
  }
}

function splitMarkedMath(value: string): Segment[] {
  const segments: Segment[] = [];
  const marker = /\\\((.+?)\\\)|\\\[([\s\S]+?)\\\]/g;
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = marker.exec(value)) !== null) {
    if (match.index > cursor) segments.push({ kind: "text", value: value.slice(cursor, match.index) });
    segments.push({
      kind: "math",
      value: match[1] ?? match[2] ?? "",
      display: Boolean(match[2]),
    });
    cursor = marker.lastIndex;
  }

  if (cursor < value.length) segments.push({ kind: "text", value: value.slice(cursor) });
  return segments;
}

function splitAutomaticMath(value: string): Segment[] {
  const segments: Segment[] = [];
  const pattern = /(?:[A-Za-z][A-Za-z0-9_']*\s*(?:=|!=|≠|≤|≥|<|>|∥|\||\+|−|-|×|÷|\*|\/|\^)\s*[A-Za-z0-9_{}.'+-]+)+|[A-Z]{1,4}(?:['′])?|[+-]?\d+(?:[.,]\d+)*(?:\^\d+)?(?:[%°])?/g;
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(value)) !== null) {
    const token = match[0];
    if (!/[0-9A-Za-z]/.test(token)) continue;
    if (match.index > cursor) segments.push({ kind: "text", value: value.slice(cursor, match.index) });
    segments.push({ kind: "math", value: token });
    cursor = pattern.lastIndex;
  }

  if (cursor < value.length) segments.push({ kind: "text", value: value.slice(cursor) });
  return segments;
}

function MathSegment({ segment }: { segment: Segment }) {
  const html = useMemo(() => renderTex(segment.value, segment.display), [segment.value, segment.display]);

  if (!html) return <span className="math-invalid" aria-label="تعذرت قراءة الصياغة الرياضية">صياغة غير متاحة</span>;
  return (
    <span
      className={segment.display ? "math-display" : "math-run"}
      dir="ltr"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function MathValue({ value, display = false }: { value: string; display?: boolean }) {
  return <MathSegment segment={{ kind: "math", value, display }} />;
}

export function MathText({ children, className = "" }: { children: string; className?: string }) {
  const segments = useMemo(
    () => splitMarkedMath(children).flatMap((segment) =>
      segment.kind === "text" ? splitAutomaticMath(segment.value) : [segment],
    ),
    [children],
  );

  return (
    <span className={`math-text ${className}`}>
      {segments.map((segment, index) =>
        segment.kind === "math" ? (
          <MathSegment key={`${index}-${segment.value}`} segment={segment} />
        ) : (
          <Fragment key={`${index}-${segment.value}`}>{segment.value}</Fragment>
        ),
      )}
    </span>
  );
}

export function renderTexToHtml(tex: string) {
  return renderTex(tex);
}