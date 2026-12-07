/** لوحة السمكة الذهبية — رسم SVG مسطح بألوان نظام التصميم */
export function FishScene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 330" className={className} role="img" aria-label="لوحة السمكة الذهبية">
      <defs>
        <linearGradient id="gfGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E8BE88" />
          <stop offset="1" stopColor="#C08B4B" />
        </linearGradient>
        <linearGradient id="gfSea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8FBBB1" />
          <stop offset="1" stopColor="#5E9086" />
        </linearGradient>
      </defs>

      {/* السماء */}
      <rect width="480" height="330" rx="18" fill="#F3F1F9" />
      <circle cx="404" cy="66" r="34" fill="#D9A86C" opacity="0.9" />
      <circle cx="404" cy="66" r="46" fill="#D9A86C" opacity="0.22" />

      {/* غيوم خفيفة */}
      <g fill="#FFFFFF" opacity="0.85">
        <ellipse cx="96" cy="58" rx="42" ry="13" />
        <ellipse cx="136" cy="48" rx="30" ry="10" />
        <ellipse cx="284" cy="86" rx="36" ry="10" opacity="0.7" />
      </g>

      {/* البحر */}
      <path
        d="M0 178c40-18 80-18 120 0s80 18 120 0 80-18 120 0 80 18 120 0v152H0Z"
        fill="url(#gfSea)"
        opacity="0.5"
      />
      <path
        d="M0 206c40-16 80-16 120 0s80 16 120 0 80-16 120 0 80 16 120 0v124H0Z"
        fill="url(#gfSea)"
        opacity="0.85"
      />
      <path d="M0 250c48-14 96-14 144 0s96 14 144 0 96-14 144 0 34 10 48 6v74H0Z" fill="#51447A" opacity="0.85" />

      {/* فقاعات */}
      <g fill="none" stroke="#E9F3F0" strokeWidth="2.5" opacity="0.9">
        <circle cx="352" cy="238" r="7" />
        <circle cx="372" cy="214" r="4.5" />
        <circle cx="344" cy="206" r="3" />
        <circle cx="118" cy="248" r="5.5" />
        <circle cx="102" cy="228" r="3.5" />
      </g>

      {/* السمكة الذهبية */}
      <g className="anim-swim">
        <g transform="translate(150 132) rotate(-4)">
          <path
            d="M-6 34c26-36 62-54 96-54 25 0 46 8 64 26-19 9-28 19-28 29s9 20 28 29c-18 18-39 26-64 26-34 0-70-18-96-56Z"
            fill="url(#gfGold)"
          />
          <path d="M-6 34c13-9 20-18 20-28l-18 7-7-11z" fill="#B8854A" />
          <path d="M72 4c14 8 21 20 21 34" stroke="#B8854A" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M52 12c10 7 15 16 15 26" stroke="#C08B4B" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.7" />
          <circle cx="130" cy="26" r="7.5" fill="#252338" />
          <circle cx="133" cy="23" r="2.6" fill="#FFF" />
          {/* بريق */}
          <g fill="#F7F7FB" opacity="0.9">
            <path d="M178-18l3.4 7 7 3.4-7 3.4-3.4 7-3.4-7-7-3.4 7-3.4Z" />
            <path d="M196 8l2.2 4.6 4.6 2.2-4.6 2.2-2.2 4.6-2.2-4.6-4.6-2.2 4.6-2.2Z" opacity="0.75" />
          </g>
        </g>
      </g>

      {/* موجات زخرفية أمامية */}
      <g fill="none" stroke="#79AFA5" strokeWidth="3" strokeLinecap="round" opacity="0.55">
        <path d="M28 300c22-12 44-12 66 0" />
        <path d="M210 306c22-12 44-12 66 0" />
        <path d="M382 298c22-12 44-12 66 0" />
      </g>
    </svg>
  );
}
