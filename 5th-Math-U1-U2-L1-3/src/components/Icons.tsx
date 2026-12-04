interface IconProps {
  size?: number;
  className?: string;
}

function S({ size = 20, className, children, fill = "none" }: IconProps & { children: React.ReactNode; fill?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const IconClock = (p: IconProps) => (
  <S {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </S>
);
export const IconSound = (p: IconProps) => (
  <S {...p}>
    <path d="M11 5 6 9H3v6h3l5 4z" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
  </S>
);
export const IconMute = (p: IconProps) => (
  <S {...p}>
    <path d="M11 5 6 9H3v6h3l5 4z" />
    <path d="m16 9 5 6M21 9l-5 6" />
  </S>
);
export const IconCheck = (p: IconProps) => (
  <S {...p}>
    <path d="m4 12.5 5 5L20 6.5" />
  </S>
);
export const IconX = (p: IconProps) => (
  <S {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </S>
);
export const IconUp = (p: IconProps) => (
  <S {...p}>
    <path d="m6 14 6-6 6 6" />
  </S>
);
export const IconDown = (p: IconProps) => (
  <S {...p}>
    <path d="m6 10 6 6 6-6" />
  </S>
);
export const IconNext = (p: IconProps) => (
  <S {...p}>
    <path d="M14 6l-6 6 6 6" />
  </S>
);
export const IconPrev = (p: IconProps) => (
  <S {...p}>
    <path d="m10 6 6 6-6 6" />
  </S>
);
export const IconPrint = (p: IconProps) => (
  <S {...p}>
    <path d="M7 8V3h10v5" />
    <rect x="4" y="8" width="16" height="8" rx="2" />
    <path d="M7 14h10v7H7z" />
  </S>
);
export const IconDownload = (p: IconProps) => (
  <S {...p}>
    <path d="M12 3v12m0 0 4-4m-4 4-4-4" />
    <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
  </S>
);
export const IconLock = (p: IconProps) => (
  <S {...p}>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </S>
);
export const IconUser = (p: IconProps) => (
  <S {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1.5-4 5-5.5 8-5.5S18.5 17 20 21" />
  </S>
);
export const IconChart = (p: IconProps) => (
  <S {...p}>
    <path d="M4 4v16h16" />
    <path d="m7 14 3-4 3 2 4-6" />
  </S>
);
export const IconGrid = (p: IconProps) => (
  <S {...p}>
    <path d="M4 4v16h16" />
    <path d="M8 16v-4M12 16V8M16 16v-6" />
    <circle cx="12" cy="8" r="1.4" fill="currentColor" stroke="none" />
  </S>
);
export const IconAngle = (p: IconProps) => (
  <S {...p}>
    <path d="M5 19h15M5 19 17 6" />
    <path d="M11 19a7 7 0 0 0-2-5" />
  </S>
);
export const IconPhone = (p: IconProps) => (
  <S {...p}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
  </S>
);
export const IconRefresh = (p: IconProps) => (
  <S {...p}>
    <path d="M20 11a8 8 0 1 0-2.3 6.3" />
    <path d="M20 4v7h-7" />
  </S>
);
export const IconEye = (p: IconProps) => (
  <S {...p}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7" />
    <circle cx="12" cy="12" r="3" />
  </S>
);
export const IconTrash = (p: IconProps) => (
  <S {...p}>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
    <path d="M10 11v6M14 11v6" />
  </S>
);
export const IconBook = (p: IconProps) => (
  <S {...p}>
    <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
    <path d="M4 19a2 2 0 0 1 2-2h13" />
  </S>
);
export const IconSend = (p: IconProps) => (
  <S {...p}>
    <path d="M21 3 10 14M21 3l-7 18-4-7-7-4z" />
  </S>
);
export const IconLogout = (p: IconProps) => (
  <S {...p}>
    <path d="M9 4H5v16h4M14 8l4 4-4 4M8 12h10" />
  </S>
);
export const IconTarget = (p: IconProps) => (
  <S {...p}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
  </S>
);
export const IconLayers = (p: IconProps) => (
  <S {...p}>
    <path d="m12 3 9 5-9 5-9-5z" />
    <path d="m3 13 9 5 9-5" />
  </S>
);
export const IconSparkle = (p: IconProps) => (
  <S {...p}>
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
  </S>
);
export const IconShapes = (p: IconProps) => (
  <S {...p}>
    <path d="M8 3 3 12h10z" />
    <rect x="13" y="13" width="8" height="8" rx="1" />
  </S>
);

/** أيقونة WhatsApp الرسمية (مسار العلامة) */
export const IconWhatsApp = ({ size = 20, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
  </svg>
);
