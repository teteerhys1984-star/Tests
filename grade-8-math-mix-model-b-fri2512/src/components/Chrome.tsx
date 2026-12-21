// الترويسة والتذييل — منقولان من `src/app/page.tsx` في المصدر مع الحفاظ على الهوية.
import { ArrowRight, BookOpen, GraduationCap, Phone, Volume2, VolumeX } from "lucide-react";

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
  const teacher = screen === "teacher";
  return (
    <header>
      <div className="bar">
        <div className="brand">
          <span>
            <BookOpen size={27} />
          </span>
          الرياضيات <i /> <small>الصف الثامن</small>
        </div>
        <div className="tools">
          <button
            type="button"
            className="teacher"
            onClick={() => {
              if (teacher) onHome();
              else onTeacher();
            }}
          >
            {teacher ? <ArrowRight /> : <GraduationCap />}
            {teacher ? "العودة" : "منطقة المعلم"}
          </button>
          <button
            type="button"
            className="volume"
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
      المهندس سومر شاهين <i />
      <a href="tel:0930215022">
        <Phone size={17} /> <bdi>0930215022</bdi>
      </a>
      <a
        className="whats"
        href="https://wa.me/963930215022"
        target="_blank"
        rel="noreferrer"
        aria-label="واتساب"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path
            d="M12 2a10 10 0 0 0-8.66 15L2 22l5.14-1.34A10 10 0 1 0 12 2Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path d="M8.6 6.5c-.5 0-2 1-2 2.9s2 4.3 3.3 5.4 3.6 2.4 5.4 2.2 2.5-1.4 2.5-2.5c0-.3-2.4-1.6-2.8-1.6s-1.1 1.5-1.6 1.5c-.7 0-3.5-2.1-3.7-3.1-.2-.5 1.1-1.1 1-1.8L9.6 6.8c-.1-.3-.5-.3-1-.3" />
        </svg>
      </a>
    </footer>
  );
}
