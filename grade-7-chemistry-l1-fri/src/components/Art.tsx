import { useState } from "react";
import { SearchIcon, XIcon } from "./Icons";
import { TeX } from "./TeX";

export function BrandMark({ size = 44 }: { size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-2xl bg-[#796A9E] text-white shadow-[0_4px_14px_rgba(121,106,158,0.18)]"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} fill="none" stroke="currentColor" strokeWidth="1.3">
        <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
        <ellipse cx="12" cy="12" rx="9.5" ry="4" />
        <ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(120 12 12)" />
      </svg>
    </span>
  );
}

export function AtomHeroArt() {
  return (
    <svg viewBox="0 0 360 300" className="h-auto w-full" role="img" aria-label="رسم توضيحي لذرّة">
      <defs>
        <linearGradient id="heroGlow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F4E5EC" />
          <stop offset="100%" stopColor="#F0EDF6" />
        </linearGradient>
      </defs>
      <circle cx="182" cy="148" r="112" fill="url(#heroGlow)" />
      <g fill="none" stroke="#A99BC8" strokeWidth="1.4" opacity="0.9">
        <ellipse cx="182" cy="148" rx="128" ry="48" />
        <ellipse cx="182" cy="148" rx="128" ry="48" transform="rotate(60 182 148)" />
        <ellipse cx="182" cy="148" rx="128" ry="48" transform="rotate(120 182 148)" />
      </g>
      <g>
        <circle cx="182" cy="100" r="7" fill="#91BEB5" />
        <circle cx="284" cy="195" r="6" fill="#DDAFC3" />
        <circle cx="71" cy="80" r="5.5" fill="#D6B979" />
        <circle cx="270" cy="75" r="4.5" fill="#A99BC8" />
        <circle cx="65" cy="215" r="6" fill="#91BEB5" />
        <circle cx="190" cy="243" r="5" fill="#DDAFC3" />
      </g>
      <g>
        <circle cx="164" cy="137" r="18" fill="#796A9E" opacity="0.16" />
        <circle cx="164" cy="137" r="12" fill="#796A9E" />
        <circle cx="187" cy="130" r="10" fill="#D6B979" />
        <circle cx="190" cy="151" r="11" fill="#796A9E" opacity="0.85" />
        <circle cx="171" cy="157" r="9" fill="#D6B979" />
      </g>
      <g fill="#817B8D" fontSize="9" fontFamily="Cairo, sans-serif">
        <text x="292" y="173" textAnchor="middle" direction="rtl">نواة</text>
        <text x="192" y="179" textAnchor="middle" direction="rtl">بروتون</text>
      </g>
      <g fill="#796A9E" opacity="0.42">
        <circle cx="306" cy="113" r="3" />
        <circle cx="49" cy="130" r="2.4" />
        <circle cx="245" cy="257" r="2.6" />
      </g>
    </svg>
  );
}

type Particle = { x: number; y: number; type: "p" | "n" };

/**
 * يوزّع مكونات النواة في صفّين واضحين: البروتونات (بنفسجية) في صف،
 * والنيوترونات (ذهبية) في صف أسفل منه، ليتمكّن الطالب من عدّ كل نوع.
 */
function nucleusGrid(protons: number, neutrons: number, spacing: number) {
  // صفّان على الأكثر: البروتونات أعلاه والنيوترونات أسفله، بلا تراكب ولا تعرّج.
  const maxPerRow = 6;
  const protonRows = Math.ceil(protons / maxPerRow);
  const neutronRows = Math.ceil(neutrons / maxPerRow);
  const particles: Particle[] = [];
  const buildRows = (count: number, type: "p" | "n", startRow: number) => {
    for (let row = 0; row < Math.ceil(count / maxPerRow); row += 1) {
      const inRow = Math.min(maxPerRow, count - row * maxPerRow);
      for (let index = 0; index < inRow; index += 1) {
        particles.push({
          x: (index - (inRow - 1) / 2) * spacing,
          y: (startRow + row) * spacing,
          type,
        });
      }
    }
  };
  buildRows(protons, "p", 0);
  buildRows(neutrons, "n", Math.max(protonRows, 1));
  const totalRows = Math.max(protonRows + neutronRows, 1);
  const offsetY = ((totalRows - 1) * spacing) / 2;
  particles.forEach((particle) => { particle.y -= offsetY; });
  const maxInRow = Math.min(maxPerRow, Math.max(protons, neutrons));
  return {
    particles,
    height: Math.max(0, (totalRows - 1) * spacing),
    width: Math.max(0, (maxInRow - 1) * spacing),
  };
}

type MiniAtomProps = {
  symbol: string;
  name: string;
  protons: number;
  neutrons: number;
  electrons: number;
};

function MiniAtom({ symbol, name, protons, neutrons, electrons }: MiniAtomProps) {
  const cx = 132;
  const cy = 108;
  const spacing = 22;
  const protonRow = protons > 0 ? Array.from({ length: protons }, (_, i) => (i - (protons - 1) / 2) * spacing) : [];
  const neutronRow = neutrons > 0 ? Array.from({ length: neutrons }, (_, i) => (i - (neutrons - 1) / 2) * spacing) : [];
  const shellRadius = 96;
  const electronPoints = Array.from({ length: electrons }, (_, index) => {
    const angle = (Math.PI * 2 * index) / Math.max(electrons, 1) - Math.PI / 2;
    return { x: cx + Math.cos(angle) * shellRadius, y: cy + Math.sin(angle) * shellRadius };
  });
  const rowGap = 30;
  const nucleusWidth = Math.max(protonRow.length, neutronRow.length, 1) * spacing + 30;
  const nucleusHeight = (neutrons > 0 ? 2 : 1) * rowGap + 22;
  const nucleusTop = cy - nucleusHeight / 2;
  const protonY = nucleusTop + (neutrons > 0 ? 24 : nucleusHeight / 2);
  const neutronY = protonY + rowGap;
  return (
    <div className="flex flex-col rounded-2xl border border-[#E8E3ED] bg-white px-2 pb-2 pt-2">
      <div className="flex w-full items-center justify-between gap-1 px-1">
        <span className="text-[13px] font-bold text-[#302D3A]">{name}</span>
        <span className="rounded-full bg-[#F0EDF6] px-2.5 py-0.5 text-[13px] font-bold text-[#605080]" dir="ltr">{symbol}</span>
      </div>
      <svg viewBox="0 0 270 262" className="mt-1 h-auto w-full" role="img" aria-label={`نموذج ذرّة ${name}`}>
        <circle cx={cx} cy={cy} r="124" fill="#FBF9FD" stroke="#F0EDF6" />
        <circle cx={cx} cy={cy} r={shellRadius} fill="none" stroke="#B9AECF" strokeWidth="1.8" strokeDasharray="5 5" />
        {electronPoints.map((point, index) => (
          <g key={`e-${index}`}>
            <circle cx={point.x} cy={point.y} r="13" fill="#91BEB5" opacity="0.2" />
            <circle cx={point.x} cy={point.y} r="8" fill="#91BEB5" stroke="#FFFFFF" strokeWidth="1.8" />
          </g>
        ))}
        <rect x={cx - nucleusWidth / 2} y={nucleusTop} width={nucleusWidth} height={nucleusHeight} rx="18" fill="#F3EFF9" stroke="#C9BFDB" strokeWidth="1.6" />
        {protonRow.map((x, index) => (
          <circle key={`p-${index}`} cx={cx + x} cy={protonY} r="9.7" fill="#796A9E" stroke="#FFFFFF" strokeWidth="2" />
        ))}
        {neutronRow.map((x, index) => (
          <circle key={`n-${index}`} cx={cx + x} cy={neutronY} r="9.7" fill="#D6B979" stroke="#FFFFFF" strokeWidth="2" />
        ))}
        {neutrons > 0 ? (
          <>
            <text x={cx} y={neutronY + 27} textAnchor="middle" fontSize="9" fontWeight="600" fill="#8D712D" fontFamily="Cairo, sans-serif" direction="rtl">صف النيوترونات</text>
            <text x={cx} y={protonY - 17} textAnchor="middle" fontSize="9" fontWeight="600" fill="#796A9E" fontFamily="Cairo, sans-serif" direction="rtl">صف البروتونات</text>
          </>
        ) : (
          <text x={cx} y={cy + 28} textAnchor="middle" fontSize="8" fill="#A9A3B5" fontFamily="Cairo, sans-serif" direction="rtl">بروتون واحد</text>
        )}
        <text x={cx} y="250" textAnchor="middle" fontSize="9" fill="#817B8D" fontFamily="Cairo, sans-serif" direction="rtl">إلكترونات على المدار</text>
      </svg>
    </div>
  );
}

export function ParticleLegend({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex flex-wrap items-center justify-center gap-x-5 gap-y-2 ${compact ? "text-[10px]" : "text-xs"} text-[#817B8D]`}>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#796A9E]" /> بروتون
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#D6B979]" /> نيوترون
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#91BEB5]" /> إلكترون
      </span>
    </div>
  );
}

export function ThreeAtomsFigure() {
  const [zoomed, setZoomed] = useState(false);
  return (
    <figure className="rounded-2xl border border-[#E8E3ED] bg-[#FBF9FD] p-3 sm:p-4">
      <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-[#E8E3ED] bg-white px-2.5 py-1.5">
        <span className="text-[10px] leading-5 text-[#817B8D]">قارني أعداد الجسيمات في النوى الثلاث</span>
        <button
          type="button"
          onClick={() => setZoomed(true)}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E8E3ED] bg-[#F0EDF6] px-2 py-1 text-[10px] font-medium text-[#605080] transition-colors hover:bg-[#E7E2F0]"
        >
          <SearchIcon className="h-3.5 w-3.5" /> تكبير الصورة
        </button>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
        <MiniAtom symbol="H" name="الهيدروجين" protons={1} neutrons={0} electrons={1} />
        <MiniAtom symbol="Li" name="الليثيوم" protons={3} neutrons={4} electrons={3} />
        <MiniAtom symbol="C" name="الكربون" protons={6} neutrons={6} electrons={6} />
      </div>
      {zoomed ? (
        <FigureLightbox title="نماذج ذرّات الهيدروجين والليثيوم والكربون — عرض مكبّر" onClose={() => setZoomed(false)}>
          <div className="overflow-x-auto pb-1">
            <div className="grid min-w-[660px] grid-cols-3 gap-2">
              <MiniAtom symbol="H" name="الهيدروجين" protons={1} neutrons={0} electrons={1} />
              <MiniAtom symbol="Li" name="الليثيوم" protons={3} neutrons={4} electrons={3} />
              <MiniAtom symbol="C" name="الكربون" protons={6} neutrons={6} electrons={6} />
            </div>
          </div>
          <p className="mt-2 text-center text-[10px] text-[#817B8D]">اسحبي أفقياً لمقارنة النوى الثلاث، وكل دائرة جسيم واحد.</p>
        </FigureLightbox>
      ) : null}
      <div className="mt-3 flex flex-col items-center gap-2 border-t border-[#E8E3ED] pt-2.5 sm:flex-row sm:justify-between">
        <figcaption className="text-center text-[10px] leading-5 text-[#817B8D] sm:text-right">
          كل دائرة جسيم واحد: البنفسجي بروتون والذهبي نيوترون. (مستوحى من رسم الصفحة <span dir="ltr">125</span>)
        </figcaption>
        <ParticleLegend compact />
      </div>
    </figure>
  );
}

function FigureLightbox({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#302D3A]/45 p-3" role="dialog" aria-modal="true" aria-label={title}>
      <div className="max-h-[92vh] w-full max-w-4xl overflow-auto rounded-2xl border border-[#E8E3ED] bg-[#FBF9FD] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-[#E8E3ED] bg-white px-3 py-2">
          <p className="text-[11px] font-semibold text-[#302D3A]">{title}</p>
          <button type="button" onClick={onClose} aria-label="إغلاق التكبير" className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E8E3ED] text-[#796A9E] hover:bg-[#F0EDF6]">
            <XIcon className="h-4 w-4" />
          </button>
        </div>
        <div className="p-2.5 sm:p-4">{children}</div>
      </div>
    </div>
  );
}

function CarbonDiagram({ large = false }: { large?: boolean }) {
  const mainSpacing = 34;
  const grid = nucleusGrid(6, 6, mainSpacing);
  const cx = 200;
  const cy = 160;
  const ringRadius = 124;
  const electrons = Array.from({ length: 6 }, (_, index) => {
    const angle = (Math.PI * 2 * index) / 6 - Math.PI / 2 + Math.PI / 6;
    return { x: cx + Math.cos(angle) * ringRadius, y: cy + Math.sin(angle) * ringRadius };
  });
  const nucleusRx = grid.width / 2 + 26;
  const nucleusRy = grid.height / 2 + 26;
  const zoomSpacing = 52;
  const zoomGrid = nucleusGrid(6, 6, zoomSpacing);
  const zy = 106;
  const zoomRx = zoomGrid.width / 2 + 38;
  const zoomRy = zoomGrid.height / 2 + 34;
  return (
    <div>
      <div className="rounded-xl border border-[#E8E3ED] bg-white p-2">
        <div className="mb-0.5 flex items-center justify-between px-1">
          <span className="text-[11px] font-bold text-[#302D3A]">الذرّة كاملة</span>
          <span className="text-[9px] text-[#817B8D]">إلكترونات على المدار</span>
        </div>
        <svg viewBox="0 0 400 300" className="mx-auto h-auto w-full max-w-md" role="img" aria-label="ذرّة كاملة: نواة وإلكترونات على مدار">
          <circle cx={cx} cy={cy} r={ringRadius + 8} fill="#FBF9FD" />
          <circle cx={cx} cy={cy} r={ringRadius} fill="none" stroke="#B9AECF" strokeWidth="1.9" strokeDasharray="6 5" />
          {electrons.map((point, index) => (
            <g key={`main-e-${index}`}>
              <circle cx={point.x} cy={point.y} r="15" fill="#91BEB5" opacity="0.18" />
              <circle cx={point.x} cy={point.y} r="9" fill="#91BEB5" stroke="#FFFFFF" strokeWidth="1.9" />
            </g>
          ))}
          <rect x={cx - nucleusRx} y={cy - nucleusRy} width={nucleusRx * 2} height={nucleusRy * 2} rx="24" fill="#F3EFF9" stroke="#C9BFDB" strokeWidth="1.5" />
          {grid.particles.map((particle, index) => (
            <circle key={`main-p-${index}`} cx={cx + particle.x} cy={cy + particle.y} r="11.5" fill={particle.type === "p" ? "#796A9E" : "#D6B979"} stroke="#FFFFFF" strokeWidth="2.1" />
          ))}
          <path d={`M${cx} ${cy + nucleusRy} v14`} stroke="#C9C1D6" strokeWidth="1.2" />
          <text x={cx} y="298" textAnchor="middle" fontSize="11" fill="#605080" fontWeight="700" fontFamily="Cairo, sans-serif" direction="rtl">النواة</text>
        </svg>
      </div>
      <div className="mt-2 rounded-xl border border-[#A99BC8]/45 bg-white p-2">
        <div className="mb-0.5 flex items-center justify-between px-1">
          <span className="text-[11px] font-bold text-[#302D3A]">تكبير النواة</span>
          <span className="text-[9px] text-[#817B8D]">لعدّ البروتونات والنيوترونات</span>
        </div>
        <svg viewBox="0 0 340 250" className="mx-auto h-auto w-full max-w-sm" role="img" aria-label="تكبير النواة: صف بروتونات وصف نيوترونات">
          <rect x={170 - zoomRx} y={zy - zoomRy} width={zoomRx * 2} height={zoomRy * 2} rx="28" fill="#F3EFF9" stroke="#C9BFDB" strokeWidth="1.6" />
          {zoomGrid.particles.map((particle, index) => (
            <circle key={`zoom-p-${index}`} cx={170 + particle.x} cy={zy + particle.y} r={large ? 21 : 19} fill={particle.type === "p" ? "#796A9E" : "#D6B979"} stroke="#FFFFFF" strokeWidth="2.6" />
          ))}

        </svg>
        <div className="mt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-[#E8E3ED] pt-1.5 text-[10px] text-[#5B5566]">
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-[#796A9E]" /> الصف العلوي: بروتونات</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-[#D6B979]" /> الصف السفلي: نيوترونات</span>
        </div>
      </div>
    </div>
  );
}

export function CarbonModelFigure() {
  const [zoomed, setZoomed] = useState(false);
  return (
    <figure className="rounded-2xl border border-[#E8E3ED] bg-[#FBF9FD] p-2.5 sm:p-3">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-1 px-1">
        <span className="rounded-full bg-[#F0EDF6] px-2.5 py-0.5 text-[10px] font-semibold text-[#605080]">نموذج ذرّة متعادلة كهربائياً</span>
        <button type="button" onClick={() => setZoomed(true)} className="inline-flex items-center gap-1 rounded-lg border border-[#E8E3ED] bg-white px-2 py-0.5 text-[9px] font-medium text-[#605080] hover:bg-[#F0EDF6]">
          <SearchIcon className="h-3 w-3" /> تكبير
        </button>
      </div>
      <CarbonDiagram />
      <figcaption className="mt-2 text-center text-[10px] leading-5 text-[#817B8D] sm:text-xs">
        كل دائرة تمثّل جسيماً واحداً؛ يوضّح إطار التكبير النواة بحجم أكبر لتسهيل العدّ.
      </figcaption>
      {zoomed ? (
        <FigureLightbox title="نموذج الذرّة — عرض مكبّر" onClose={() => setZoomed(false)}>
          <div className="rounded-xl border border-[#E8E3ED] bg-white p-2">
            <CarbonDiagram large />
          </div>
        </FigureLightbox>
      ) : null}
    </figure>
  );
}

export function SymbolFigure() {
  return (
    <figure className="overflow-hidden rounded-2xl border border-[#E8E3ED] bg-[#FBF9FD]">
      <div className="flex items-center justify-between gap-2 border-b border-[#E8E3ED] bg-white/70 px-3 py-1.5">
        <span className="rounded-full bg-[#F0EDF6] px-2.5 py-0.5 text-[10px] font-semibold text-[#605080]">التمثيل الرمزي للذرّة</span>
        <span className="text-[9px] text-[#817B8D]">تأمّلي موضع كل عدد حول الرمز</span>
      </div>
      <div className="flex flex-col items-center justify-center px-4 py-5">
        <div className="relative flex h-28 w-full max-w-[240px] items-center justify-center rounded-2xl border border-[#E8E3ED] bg-white shadow-[0_3px_12px_rgba(48,45,58,0.05)]">
          <svg viewBox="0 0 240 112" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <circle cx="120" cy="56" r="44" fill="#F8F7FC" />
            <ellipse cx="120" cy="56" rx="62" ry="20" fill="none" stroke="#E8E3ED" strokeWidth="1.2" />
            <ellipse cx="120" cy="56" rx="62" ry="20" fill="none" stroke="#F4E5EC" strokeWidth="1.2" transform="rotate(56 120 56)" />
          </svg>
          <TeX latex="{}^{23}_{11}\mathrm{Na}" display className="relative text-3xl text-[#302D3A]" />
        </div>
        <figcaption className="mt-3 text-center text-[11px] leading-5 text-[#817B8D]">
          رمز ذرّة الصوديوم كما يرد في الدرس؛ الرقم في الوسط هو رمز العنصر.
        </figcaption>
      </div>
    </figure>
  );
}

export function QuestionArt({ type }: { type: "three-atoms" | "carbon-model" | "symbol" }) {
  switch (type) {
    case "three-atoms":
      return <ThreeAtomsFigure />;
    case "carbon-model":
      return <CarbonModelFigure />;
    case "symbol":
      return <SymbolFigure />;
  }
}
