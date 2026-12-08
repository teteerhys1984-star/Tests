import { PhoneIcon, WhatsAppIcon } from "./Doodles";

const PHONE_HREF = "tel:+963930215022";
const PHONE_TEXT = "0930215022";
const WHATSAPP = "https://wa.me/963930215022";

export function ContactBar({ onOpenTeacher }: { onOpenTeacher?: () => void }) {
  return (
    <footer className="relative z-10 mt-10 no-print">
      <div className="mx-auto max-w-5xl px-4 pb-8">
        <div className="rounded-3xl border border-line bg-card/90 px-4 py-4 backdrop-blur sm:px-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
            <div className="flex items-center gap-3 text-center sm:text-right">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-lilac text-purple-deep">
                <span className="font-display text-lg font-semibold">س</span>
              </span>
              <div className="leading-tight">
                <p className="font-display text-[15px] font-semibold text-ink">المهندس سومر شاهين</p>
                <a
                  href={PHONE_HREF}
                  className="text-[15px] font-bold text-pink-deep underline-offset-4 hover:underline"
                  dir="ltr"
                >
                  {PHONE_TEXT}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <a
                href={PHONE_HREF}
                aria-label={`اتصال: ${PHONE_TEXT}`}
                className="grid h-11 w-11 place-items-center rounded-2xl border border-line bg-paper text-purple-deep transition hover:-translate-y-0.5 hover:bg-lilac"
              >
                <PhoneIcon className="h-5 w-5" />
              </a>
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="grid h-11 w-11 place-items-center rounded-2xl border border-line bg-paper text-mint-deep transition hover:-translate-y-0.5 hover:bg-lilac"
              >
                <WhatsAppIcon className="h-5 w-5" />
              </a>
              {onOpenTeacher && (
                <button
                  type="button"
                  onClick={onOpenTeacher}
                  className="ms-1 h-11 rounded-2xl border border-line bg-lilac px-4 text-[13px] font-bold text-ink-soft transition hover:bg-purple/25 hover:text-ink"
                >
                  منطقة المعلم
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
