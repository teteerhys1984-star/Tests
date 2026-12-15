import katex from "katex";

const render = (tex: string, display: boolean) => {
  try {
    return katex.renderToString(tex, {
      throwOnError: false,
      displayMode: display,
      strict: false,
      trust: false,
    });
  } catch {
    return `<span>${tex.replace(/[<>&]/g, "")}</span>`;
  }
};

export function MathInline({ tex }: { tex: string }) {
  return (
    <span
      dir="ltr"
      className="math-inline"
      dangerouslySetInnerHTML={{ __html: render(tex, false) }}
    />
  );
}

export function MathBlock({ tex }: { tex: string }) {
  return (
    <div
      dir="ltr"
      className="math-block"
      dangerouslySetInnerHTML={{ __html: render(tex, true) }}
    />
  );
}

/** يعرض نصاً عربياً تتخلله رياضيات بين علامتي دولار $...$ */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/\$([^$]+)\$/g);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <MathInline key={i} tex={p} />
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}
