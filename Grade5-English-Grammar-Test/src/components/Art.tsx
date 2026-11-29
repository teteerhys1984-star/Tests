import { Baby, Blocks, BookOpen, Brush, CircleCheck, CircleHelp, EyeOff, Hand, KeyRound, Library, Palette, Save, Shuffle, Tag, Target, Timer, Trophy, User, Zap, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  blocks: Blocks, shuffle: Shuffle, hand: Hand, key: KeyRound, help: CircleHelp, tag: Tag, book: BookOpen,
  palette: Palette, brush: Brush, library: Library, baby: Baby, trophy: Trophy,
  timer: Timer, save: Save, eye: EyeOff, check: CircleCheck, user: User, zap: Zap, target: Target,
};

/** Bundled icon (no emoji fonts needed). */
export function AppIcon({ name, size = 24, className = "" }: { name: string; size?: number; className?: string }) {
  const I = ICONS[name] ?? Blocks;
  return <I size={size} strokeWidth={2.4} className={className} aria-hidden="true" />;
}

/** Friendly inline illustrations (no external images). */

export function Mascot({
  mood = "happy",
  size = 96,
  className = "",
}: {
  mood?: "happy" | "cheer" | "think";
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={className}
      role="img"
      aria-label="A friendly bird mascot"
    >
      {/* feet */}
      <path d="M44 106 q-6 8 -14 6 M44 106 q0 9 -4 12 M76 106 q6 8 14 6 M76 106 q0 9 4 12" stroke="#fb923c" strokeWidth="5" strokeLinecap="round" fill="none" />
      {/* body */}
      <ellipse cx="60" cy="68" rx="42" ry="40" fill="#38bdf8" />
      <ellipse cx="60" cy="80" rx="27" ry="24" fill="#e0f7ff" />
      {/* wings */}
      <path d="M20 70 q-14 4 -12 20 q14 2 22 -8z" fill="#0ea5e9" />
      <path d="M100 70 q14 4 12 20 q-14 2 -22 -8z" fill="#0ea5e9" />
      {/* graduation cap */}
      <path d="M60 14 L96 28 L60 42 L24 28z" fill="#17324d" />
      <path d="M40 36 v10 q20 10 40 0 v-10 L60 44z" fill="#254e75" />
      <path d="M94 29 v14" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
      <circle cx="94" cy="46" r="4" fill="#fbbf24" />
      {/* eyes */}
      <circle cx="44" cy="62" r="11" fill="#fff" />
      <circle cx="76" cy="62" r="11" fill="#fff" />
      <circle cx={mood === "think" ? 47 : 45} cy={mood === "think" ? 59 : 63} r="5.5" fill="#17324d" />
      <circle cx={mood === "think" ? 79 : 77} cy={mood === "think" ? 59 : 63} r="5.5" fill="#17324d" />
      <circle cx="47" cy="60.5" r="1.8" fill="#fff" />
      <circle cx="79" cy="60.5" r="1.8" fill="#fff" />
      {/* beak */}
      <path d="M52 74 q8 -5 16 0 q-8 12 -16 0z" fill="#fbbf24" />
      {/* cheeks */}
      <circle cx="30" cy="76" r="5" fill="#fda4af" opacity="0.7" />
      <circle cx="90" cy="76" r="5" fill="#fda4af" opacity="0.7" />
      {mood === "cheer" && (
        <>
          <path d="M14 38 l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3z" fill="#fbbf24" />
          <path d="M104 52 l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2z" fill="#fb923c" />
        </>
      )}
    </svg>
  );
}

export function Star({ className = "", size = 24, color = "#fbbf24" }: { className?: string; size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"
        fill={color}
        stroke="#fff"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Cloud({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 48" className={className} aria-hidden="true">
      <path d="M22 44a16 16 0 0 1-1-32 20 20 0 0 1 38-4 17 17 0 0 1 17 14 14 14 0 0 1-2 22z" fill="#fff" opacity="0.9" />
    </svg>
  );
}

export function WhatsAppIcon({ size = 24, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

export function SpeakerIcon({ muted, size = 22 }: { muted: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" />
      {muted ? (
        <>
          <path d="M16 9l5 6" />
          <path d="M21 9l-5 6" />
        </>
      ) : (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9 9 0 0 1 0 13" />
        </>
      )}
    </svg>
  );
}

export function CheckIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export function CrossIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}
