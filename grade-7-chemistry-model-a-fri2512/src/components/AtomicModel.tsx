/**
 * نماذج ذرية مرسومة بدقّة: النواة في المركز، البروتونات والنيوترونات داخلها،
 * والإلكترونات حولها لا داخلها. رسم توضيحي غير مقياسي — يُوضَّح ذلك في الوسم.
 */

const COPPER = "#D4622A";
const INK = "#12304A";
const NEUTRON = "#3C6484";
const SKY = "#3E8FB8";

interface Props {
  protons: number;
  neutrons: number;
  electrons: number;
  size?: number;
  /** إظهار مفتاح الجسيمات وشحناتها */
  legend?: boolean;
  /** وسوم داخل الرسم (تُخفى في الرسوم الصغيرة) */
  labels?: boolean;
  caption?: string;
  spin?: boolean;
  className?: string;
}

/** توزيع الجسيمات داخل النواة بترتيب حلزوني ثابت (بلا عشوائية). */
function nucleons(total: number, protons: number, neutrons: number, radius: number, r: number) {
  const pts: { x: number; y: number; t: "p" | "n"; r: number }[] = [];
  if (total <= 0) return pts;
  const golden = Math.PI * (3 - Math.sqrt(5));
  let pLeft = protons;
  let nLeft = neutrons;
  for (let i = 0; i < total; i++) {
    const rad = total === 1 ? 0 : radius * Math.sqrt((i + 0.4) / total);
    const ang = i * golden;
    const useProton = (i % 2 === 0 && pLeft > 0) || nLeft === 0;
    const t: "p" | "n" = useProton ? "p" : "n";
    if (useProton) pLeft--;
    else nLeft--;
    pts.push({ x: Math.cos(ang) * rad, y: Math.sin(ang) * rad, t, r });
  }
  return pts;
}

export function AtomModel({
  protons,
  neutrons,
  electrons,
  size = 300,
  legend = true,
  labels = true,
  caption,
  spin = false,
  className,
}: Props) {
  const total = protons + neutrons;
  const cx = 160;
  const cy = 150;
  const nucleonR = total <= 4 ? 17 : total <= 9 ? 14 : 12;
  const nucleusR = Math.max(nucleonR + 4, Math.sqrt(total) * nucleonR * 0.95 + 4);
  const orbitR = Math.min(126, nucleusR + 74);
  const pts = nucleons(total, protons, neutrons, Math.max(0, nucleusR - nucleonR), nucleonR);

  const ePts = Array.from({ length: electrons }, (_, i) => {
    const a = (i / Math.max(1, electrons)) * Math.PI * 2 - Math.PI / 2;
    return { x: cx + Math.cos(a) * orbitR, y: cy + Math.sin(a) * orbitR };
  });

  return (
    <figure className={className}>
      <svg
        viewBox="0 0 320 322"
        className="mx-auto h-auto w-full"
        style={{ maxWidth: size }}
        role="img"
        aria-label={`نموذج ذري: ${protons} بروتون و${neutrons} نيوترون و${electrons} إلكترون`}
      >
        <defs>
          <radialGradient id="nucleusGlow" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#1E4E74" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#1E4E74" stopOpacity="0.03" />
          </radialGradient>
        </defs>

        {/* مدارات الإلكترونات — رسم توضيحي */}
        <g style={spin ? { transformOrigin: `${cx}px ${cy}px`, animation: "atom-spin 46s linear infinite" } : undefined}>
          <circle cx={cx} cy={cy} r={orbitR} fill="none" stroke={INK} strokeOpacity="0.28" strokeWidth="1" strokeDasharray="3 6" />
          <circle cx={cx} cy={cy} r={orbitR * 0.72} fill="none" stroke={INK} strokeOpacity="0.16" strokeWidth="1" strokeDasharray="2 8" />
          {ePts.map((e, i) => (
            <g key={i}>
              <circle cx={e.x} cy={e.y} r="9" fill={SKY} fillOpacity="0.16" />
              <circle cx={e.x} cy={e.y} r="5.6" fill={SKY} stroke="#FFFFFF" strokeWidth="1.4" />
              <path d={`M ${e.x - 3} ${e.y} H ${e.x + 3}`} stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" />
            </g>
          ))}
        </g>

        {/* النواة */}
        <circle cx={cx} cy={cy} r={nucleusR + 9} fill="url(#nucleusGlow)" />
        <circle cx={cx} cy={cy} r={nucleusR} fill="#F7F4EE" stroke={INK} strokeOpacity="0.5" strokeWidth="1.4" />
        {pts.map((p, i) => (
          <g key={i} transform={`translate(${cx + p.x} ${cy + p.y})`}>
            <circle r={p.r} fill={p.t === "p" ? COPPER : NEUTRON} stroke="#FFFFFF" strokeWidth="1.5" />
            {p.t === "p" ? (
              <path d={`M ${-p.r * 0.42} 0 H ${p.r * 0.42} M 0 ${-p.r * 0.42} V ${p.r * 0.42}`} stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <circle r={p.r * 0.34} fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeOpacity="0.85" />
            )}
          </g>
        ))}

        {/* وسوم — خارج المدارين حتى لا تتراكب مع الجسيمات */}
        {labels && (
          <>
            <text x={cx} y={16} textAnchor="middle" fill={INK} fontSize="13" fontWeight="600">
              إلكترونات حول النواة
            </text>
            <text x={cx} y={cy + orbitR + 26} textAnchor="middle" fill={INK} fontSize="13" fontWeight="600">
              النواة: بروتونات ونيوترونات
            </text>
          </>
        )}
      </svg>

      {legend && (
        <div className="mt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[12.5px] text-ink">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-full" style={{ background: COPPER }} />
            البروتون <span className="tnum" dir="ltr">(+)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-full" style={{ background: NEUTRON }} />
            النيوترون <span className="tnum" dir="ltr">(0)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-full" style={{ background: SKY }} />
            الإلكترون <span className="tnum" dir="ltr">(−)</span>
          </span>
        </div>
      )}
      {caption && <figcaption className="mt-1.5 text-center text-[12px] leading-5 text-mute">{caption}</figcaption>}
    </figure>
  );
}
