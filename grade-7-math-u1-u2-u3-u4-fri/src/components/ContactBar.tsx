import { M } from "./MathText";
import { Icons, WhatsAppIcon } from "./Icons";

export function ContactBar() {
  return (
    <footer className="no-print mt-10 border-t border-[#E5E0EE] bg-white/70">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 py-5 text-sm sm:flex-row">
        <div className="flex items-center gap-2 text-[#302D40]">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F0ECF8] text-[#7664A8]">
            <Icons.user size={16} />
          </span>
          <span className="font-semibold">المهندس سومر شاهين</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="tel:0930215022"
            className="inline-flex items-center gap-2 rounded-full border border-[#E5E0EE] bg-white px-4 py-2 text-[#302D40] transition hover:border-[#B6A8D8] hover:text-[#7664A8]"
            dir="ltr"
          >
            <Icons.phone size={16} />
            <M tex="0930215022" />
          </a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#EAF5F3] px-4 py-2 font-medium text-[#28756D] transition hover:bg-[#DDF0ED]"
          >
            <WhatsAppIcon size={18} />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </footer>
  );
}

export function SoundToggle({
  enabled,
  onToggle,
}: {
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="no-print inline-flex items-center gap-2 rounded-full border border-[#E5E0EE] bg-white px-3 py-2 text-sm text-[#777286] transition hover:border-[#B6A8D8] hover:text-[#7664A8]"
      aria-label={enabled ? "كتم الصوت" : "تشغيل الصوت"}
      title={enabled ? "كتم الصوت" : "تشغيل الصوت"}
    >
      {enabled ? <Icons.volume size={17} /> : <Icons.mute size={17} />}
      <span className="hidden sm:inline">{enabled ? "الصوت يعمل" : "الصوت مكتوم"}</span>
    </button>
  );
}

export function playChime(kind: "start" | "submit", enabled: boolean) {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = kind === "start" ? [523.25, 659.25] : [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = now + i * 0.16;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.055, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.55);
    });
    window.setTimeout(() => void ctx.close(), 1200);
  } catch {
    // المتصفح قد يمنع الصوت؛ يبقى الاختبار كاملًا دون اعتماد عليه.
  }
}