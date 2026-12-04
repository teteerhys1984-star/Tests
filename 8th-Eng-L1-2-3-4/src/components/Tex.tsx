import katex from "katex";

export function Tex({ latex, className = "" }: { latex: string; className?: string }) {
  const html = katex.renderToString(latex, {
    throwOnError: false,
    strict: false,
    trust: false,
  });
  return (
    <span
      className={`inline-block align-baseline ${className}`}
      dir="ltr"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
