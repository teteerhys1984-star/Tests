/** رسوم علمية SVG مرسومة يدوياً — نظيفة ودقيقة بلا إيموجي. */

export function RutherfordFigure() {
  const straight = [70, 95, 120, 145, 170, 195];
  return (
    <figure className="card overflow-hidden p-0">
      <svg viewBox="0 0 660 250" className="block h-auto w-full" role="img" aria-label="رسم توضيحي لتجربة رذرفورد">
        <rect width="660" height="250" fill="#EAF0F7" />
        {/* شبكة قياس خفيفة */}
        <g stroke="#DCE4ED" strokeWidth="1">
          {Array.from({ length: 13 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 55} y1="0" x2={i * 55} y2="250" />
          ))}
          {Array.from({ length: 6 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 50} x2="660" y2={i * 50} />
          ))}
        </g>

        {/* مصدر جسيمات ألفا */}
        <rect x="26" y="86" width="54" height="88" rx="7" fill="#24476A" />
        <rect x="80" y="118" width="16" height="24" rx="3" fill="#1B3450" />
        <circle cx="106" cy="130" r="5" fill="#E4A64A" />

        {/* الحزم */}
        <g stroke="#3E83B8" strokeWidth="2" fill="none">
          {straight.map((y) => (
            <line key={y} x1="110" y1={y + 10} x2="640" y2={y + 10} strokeDasharray="6 5" opacity="0.75" />
          ))}
        </g>

        {/* صفيحة الذهب */}
        <rect x="416" y="26" width="16" height="198" rx="3" fill="#E4A64A" stroke="#B9832F" strokeWidth="1.5" />

        {/* جسيم ينحرف قليلاً */}
        <path d="M110 150 L416 150 L620 62" stroke="#43A6A0" strokeWidth="2.5" fill="none" />
        {/* جسيم يرتدّ للخلف */}
        <path d="M110 140 L416 140 L188 34" stroke="#24476A" strokeWidth="2.5" fill="none" />

        {/* النقاط عند الالتحام */}
        <circle cx="424" cy="150" r="4" fill="#43A6A0" />
        <circle cx="424" cy="140" r="4" fill="#24476A" />

        <g fill="#68778A" fontSize="13" fontFamily="inherit">
          <text x="53" y="200" textAnchor="middle" fill="#202B3C">مصدر ألفا</text>
          <text x="424" y="242" textAnchor="middle" fill="#8A6520">صفيحة الذهب</text>
          <text x="560" y="52" textAnchor="middle" fill="#2F7A76">انحراف</text>
          <text x="560" y="212" textAnchor="middle" fill="#3E83B8">مرور دون انحراف</text>
        </g>
      </svg>
      <figcaption className="border-t border-line px-4 py-3 text-[13px] leading-relaxed text-muted">
        أغلب الجسيمات تمرّ دون انحراف، وقلّةٌ منها تنحرف أو ترتدّ عند اقترابها من النواة.
      </figcaption>
    </figure>
  );
}

export function LewisFigure({ symbol = "X", count = 5 }: { symbol?: string; count?: number }) {
  const five: Array<[number, number]> = [
    [74, 34],
    [106, 34],
    [136, 80],
    [106, 126],
    [74, 126],
    [44, 80],
  ];
  const dots: Array<[number, number]> = count === 5 ? five.slice(0, 5) : [];
  return (
    <div className="flex items-center justify-center rounded-xl border border-line bg-paper2 p-3">
      <svg viewBox="0 0 180 160" className="h-36 w-auto" role="img" aria-label="تمثيل لويس لذرة بخمس نقاط">
        <text
          x="90"
          y="96"
          textAnchor="middle"
          fontSize="54"
          fontWeight="600"
          fill="#24476A"
          fontFamily="IBM Plex Mono, monospace"
        >
          {symbol}
        </text>
        {dots.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="7" fill="#202B3C" />
        ))}
      </svg>
    </div>
  );
}

export function LewisCl2Figure() {
  // One shared electron pair forms the single covalent bond in Cl₂.
  const shared: Array<[number, number]> = [
    [220, 118],
    [248, 118],
  ];
  const leftLone: Array<[number, number]> = [
    [134, 46],
    [174, 46],
    [134, 190],
    [174, 190],
    [74, 108],
    [74, 132],
  ];
  const rightLone: Array<[number, number]> = [
    [306, 46],
    [346, 46],
    [306, 190],
    [346, 190],
    [406, 108],
    [406, 132],
  ];
  return (
    <div className="rounded-xl border border-line bg-paper2 p-3">
      <svg viewBox="0 0 480 240" className="block h-auto w-full" role="img" aria-label="تمثيل لويس لجزيء الكلور">
        <text x="154" y="132" textAnchor="middle" fontSize="52" fontWeight="600" fill="#24476A" fontFamily="IBM Plex Mono, monospace">
          Cl
        </text>
        <text x="326" y="132" textAnchor="middle" fontSize="52" fontWeight="600" fill="#24476A" fontFamily="IBM Plex Mono, monospace">
          Cl
        </text>
        {shared.map(([x, y], i) => (
          <circle key={`s${i}`} cx={x} cy={y} r="8" fill="#E4A64A" />
        ))}
        {leftLone.map(([x, y], i) => (
          <circle key={`l${i}`} cx={x} cy={y} r="8" fill="#202B3C" />
        ))}
        {rightLone.map(([x, y], i) => (
          <circle key={`r${i}`} cx={x} cy={y} r="8" fill="#202B3C" />
        ))}
        <g stroke="#3E83B8" strokeWidth="1.5" strokeDasharray="5 5" fill="none" opacity="0.7">
          <path d="M196 70 L244 70 L244 84" />
          <path d="M284 70 L244 70" />
        </g>
      </svg>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[13px] text-muted">
        <span className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber" /> إلكترونات مشتركة
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-body" /> إلكترونات غير مشتركة
        </span>
      </div>
    </div>
  );
}

export function Figure({ id }: { id: string }) {
  if (id === "rutherford") return <RutherfordFigure />;
  if (id === "lewis5") return <LewisFigure symbol="X" count={5} />;
  if (id === "cl2") return <LewisCl2Figure />;
  return null;
}
