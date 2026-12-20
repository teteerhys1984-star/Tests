// الترويسة والتذييل — منقولان من `src/app/page.tsx` في المصدر مع الحفاظ على الهوية.
import { Calculator, House, LockKeyhole, Phone, Volume2, VolumeX } from "lucide-react";

export type Screen = "home" | "exam" | "review" | "result" | "teacher";

export function Header({
  screen,
  muted,
  onMute,
  onHome,
  onTeacher,
}: {
  screen: Screen;
  muted: boolean;
  onMute: () => void;
  onHome: () => void;
  onTeacher: () => void;
}) {
  const inExam = screen === "exam" || screen === "review";
  return (
    <header>
      <div>
        <div className="brand">
          <span>
            <Calculator size={26} />
          </span>
          الرياضيات
        </div>
        <div className="tools">
          {screen === "home" && (
            <button type="button" onClick={onTeacher}>
              <LockKeyhole size={18} />
              منطقة المعلم
            </button>
          )}
          {!inExam && screen !== "home" && (
            <button type="button" onClick={onHome}>
              <House size={18} />
              الرئيسية
            </button>
          )}
          <button
            type="button"
            aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
            onClick={onMute}
          >
            {muted ? <VolumeX /> : <Volume2 />}
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer>
      <strong>المهندس سومر شاهين</strong>
      <i />
      <a href="tel:0930215022">
        <Phone size={17} />
        0930215022
      </a>
      <a
        aria-label="واتساب"
        href="https://wa.me/963930215022"
        target="_blank"
        rel="noreferrer"
      >
        <svg width="25" height="25" viewBox="0 0 24 24" fill="#19af64" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M12 1a11 11 0 0 0-9.5 16.54L1 23l5.64-1.48A11 11 0 1 0 12 1Zm0 2a9 9 0 1 1-4.95 16.52l-3.27.86.87-3.2A9 9 0 0 1 12 3Zm-3.5 4c-.45 0-1.8 1.1-1.8 2.8 0 2 2.9 6.1 6.65 7.2 2.45.86 3.96-.55 4.1-1.52.15-.85.08-1.06-.28-1.23l-2.28-1.09c-.39-.18-.57-.13-.8.2l-.98 1.14c-.28.31-.63.17-.98 0a8 8 0 0 1-3.09-2.83c-.2-.36-.07-.5.1-.68l.78-1c.14-.26.07-.49-.01-.7L9.09 7.3C8.96 7 8.75 7 8.5 7Z"
          />
        </svg>
      </a>
    </footer>
  );
}
