import { Medal, Phone } from 'lucide-react'

export const WA_URL = 'https://wa.me/963930215022'
export const PHONE = '0930215022'
export const NAME = 'المهندس سومر شاهين'

export function WhatsAppLogo() {
  return (
    <span className="wa-logo" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.669.15-.198.297-.767.966-.94 1.164-.173.198-.347.223-.644.074-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.496.099-.198.049-.372-.025-.521-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.197 0-.52.075-.792.372-.272.298-1.04 1.017-1.04 2.48 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.695.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.247-.694.247-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.05 0C5.46 0 .1 5.36.1 11.95c0 2.106.55 4.16 1.596 5.97L0 24l6.23-1.634a11.93 11.93 0 0 0 5.82 1.48C18.64 23.846 24 18.486 24 11.9S18.64 0 12.05 0zm0 21.83a9.87 9.87 0 0 1-5.06-1.39l-.36-.213-3.7.97.99-3.6-.234-.37a9.92 9.92 0 1 1 8.364 4.603z" />
      </svg>
    </span>
  )
}

/* شريط علوي: اسم المهندس + رقم يحوّل إلى واتساب */
export function TopBar() {
  return (
    <div className="topbar">
      <div className="wrap">
        <div className="who">
          <span className="medal">
            <Medal size={16} />
          </span>
          <span>
            {NAME} <small>· للتواصل والاستفسار</small>
          </span>
        </div>
        <a className="wa-link" href={WA_URL} target="_blank" rel="noreferrer" aria-label="تواصل عبر واتساب مع المهندس سومر شاهين" dir="ltr">
          <WhatsAppLogo />
          <span>{PHONE}</span>
          <small>واتساب</small>
        </a>
      </div>
    </div>
  )
}

/* تذييل جذّاب */
export function Footer() {
  return (
    <footer>
      <div className="stripes" />
      <div className="wrap foot">
        <a className="card-id" href={WA_URL} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', color: 'inherit' }} aria-label="واتساب">
          <WhatsAppLogo />
          <div className="name">
            {NAME}
            <small>اضغط للمراسلة المباشرة على واتساب</small>
          </div>
        </a>
        <a className="num" href={WA_URL} target="_blank" rel="noreferrer" dir="ltr">
          <Phone size={18} />
          {PHONE}
        </a>
        <div className="motto">تحدّي الفيزياء · الصف الثامن · مستوى IQ200</div>
      </div>
    </footer>
  )
}
