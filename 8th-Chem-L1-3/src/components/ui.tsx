/* عناصر مشتركة: شريط التواصل، الأيقونات، بطاقة عنصر */
import { K, R } from '../lib/tex'

/* ---------------- شعار الاختبار (دورق + مدار) ---------------- */
export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="logo-svg">
      <ellipse cx="24" cy="24" rx="20" ry="8.5" fill="none" stroke="currentColor" strokeWidth="2" transform="rotate(-24 24 24)" opacity="0.55" />
      <path
        d="M19 6h10M21.5 6v10.2L13.6 30.9a6.5 6.5 0 0 0 5.7 9.1h9.4a6.5 6.5 0 0 0 5.7-9.1L26.5 16.2V6"
        fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"
      />
      <path d="M17.4 27h13.2l2.1 3.9a4.3 4.3 0 0 1-3.8 6.1h-9.8a4.3 4.3 0 0 1-3.8-6.1Z" fill="currentColor" opacity="0.28" />
      <circle cx="24" cy="31.5" r="2.6" fill="currentColor" />
      <circle cx="20.6" cy="35.4" r="1.7" fill="currentColor" opacity="0.7" />
    </svg>
  )
}

export function WhatsAppIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.1-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  )
}

export function PhoneIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24 11.36 11.36 0 0 0 3.57.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.36 11.36 0 0 0 .57 3.57 1 1 0 0 1-.25 1.02Z" />
    </svg>
  )
}

export function LockIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.2" />
      <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" />
    </svg>
  )
}

export function SoundIcon({ muted, size = 18 }: { muted: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" fill="currentColor" stroke="none" />
      {muted ? (
        <>
          <line x1="16" y1="9" x2="22" y2="15" />
          <line x1="22" y1="9" x2="16" y2="15" />
        </>
      ) : (
        <>
          <path d="M15.5 9.5a4 4 0 0 1 0 5" />
          <path d="M18 7a8 8 0 0 1 0 10" />
        </>
      )}
    </svg>
  )
}

export function CheckIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* ---------------- شريط التواصل ---------------- */
export function ContactBar() {
  return (
    <footer className="contact-bar" aria-label="بيانات التواصل">
      <div className="contact-inner">
        <span className="contact-name">
          <Logo size={20} />
          المهندس سومر شاهين
        </span>
        <span className="contact-links">
          <a className="contact-link" href="tel:0930215022" aria-label="اتصال هاتفي 0930215022">
            <PhoneIcon />
            <span dir="ltr"><K t="0930215022" /></span>
          </a>
          <a
            className="contact-link wa"
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="مراسلة عبر واتساب"
          >
            <WhatsAppIcon />
            <span dir="ltr"><K t="+963\ 930\ 215\ 022" /></span>
          </a>
        </span>
      </div>
    </footer>
  )
}

/* ---------------- بطاقة على شكل عنصر دوري ---------------- */
export function ElementTile({
  num,
  sym,
  name,
  sub,
  className = '',
}: {
  num: string
  sym: string
  name: string
  sub?: string
  className?: string
}) {
  return (
    <div className={'elt' + (className ? ' ' + className : '')}>
      <span className="elt-num"><K t={num} /></span>
      <span className="elt-sym" dir="ltr">{sym}</span>
      <span className="elt-name">{name}</span>
      {sub && <span className="elt-sub"><R s={sub} /></span>}
    </div>
  )
}

/* ---------------- خلفية سداسية حيّة ---------------- */
export function AmbientBg() {
  return (
    <div className="ambient" aria-hidden="true">
      <svg className="hex-grid" width="100%" height="100%">
        <defs>
          <pattern id="hex" width="56" height="97" patternUnits="userSpaceOnUse" patternTransform="scale(1.4)">
            <path
              d="M28 2 54 17v30L28 62 2 47V17Z M28 66 54 81v30 M28 66 2 81v30 M54 47v30 M2 47v30"
              fill="none" stroke="currentColor" strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hex)" />
      </svg>
      <div className="ambient-tint ambient-tint-a" />
      <div className="ambient-tint ambient-tint-b" />
    </div>
  )
}
