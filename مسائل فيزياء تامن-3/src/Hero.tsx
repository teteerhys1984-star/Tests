import { Lbl, Arrow, C } from './diagrams'
import { Tex } from './math'

const pt = (a: number, r: number) => {
  const t = ((a - 90) * Math.PI) / 180
  return `${(250 + r * Math.cos(t)).toFixed(1)},${(250 + r * Math.sin(t)).toFixed(1)}`
}
const rays = Array.from({ length: 24 }, (_, i) => `250,250 ${pt(i * 15, 230)} ${pt(i * 15 + 7.5, 230)}`)

/* الصورة الافتتاحية: شارة رياضية قديمة تجمع القوى المتعامدة + الساق والعزوم + الشحنتين */
export function Hero() {
  return (
    <div className="art" aria-hidden="true">
      <svg className="hero" viewBox="0 0 500 500">
        <defs>
          <clipPath id="hc">
            <circle cx="250" cy="250" r="208" />
          </clipPath>
          <radialGradient id="hbg" cx="50%" cy="42%" r="70%">
            <stop offset="0" stopColor="#24505a" />
            <stop offset="1" stopColor="#12262e" />
          </radialGradient>
          <linearGradient id="hbeam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6ead0" />
            <stop offset="1" stopColor="#c9b88f" />
          </linearGradient>
        </defs>

        {/* خطوط سرعة رياضية خارج الشارة */}
        <g>
          <rect x="-70" y="226" width="110" height="9" rx="4.5" fill="#ee7b3b" />
          <rect x="-40" y="244" width="80" height="9" rx="4.5" fill="#f4b942" />
          <rect x="-10" y="262" width="50" height="9" rx="4.5" fill="#f3e6c4" />
          <rect x="460" y="226" width="110" height="9" rx="4.5" fill="#ee7b3b" />
          <rect x="460" y="244" width="80" height="9" rx="4.5" fill="#f4b942" />
          <rect x="460" y="262" width="50" height="9" rx="4.5" fill="#f3e6c4" />
        </g>
        <circle cx="250" cy="250" r="236" fill="none" stroke="#f3e6c4" strokeOpacity=".35" strokeDasharray="2 9" strokeWidth="3" strokeLinecap="round" />
        <circle cx="250" cy="250" r="220" fill="#0f1b22" stroke="#ee7b3b" strokeWidth="7" />
        <circle cx="250" cy="250" r="212" fill="url(#hbg)" stroke="#f4b942" strokeWidth="3" />

        <g clipPath="url(#hc)">
          <g className="spin">
            {rays.map((p, i) => (
              <polygon key={i} points={p} fill={i % 2 ? '#f4b942' : '#ee7b3b'} opacity=".08" />
            ))}
          </g>
          <circle cx="250" cy="250" r="190" fill="none" stroke="#f3e6c4" strokeOpacity=".16" strokeDasharray="5 7" />

          {/* القوى المتعامدة */}
          <g>
            <path d="M300 205V95H150" stroke="#9db5bd" strokeDasharray="6 5" fill="none" opacity=".8" />
            <path d="M150 192h13v13" stroke="#f3e6c4" fill="none" opacity=".7" />
            <g className="pulse">
              <Arrow x1={150} y1={205} x2={300} y2={205} color={C.a} w={5} />
            </g>
            <g className="pulse2">
              <Arrow x1={150} y1={205} x2={150} y2={95} color={C.b} w={5} />
            </g>
            <Arrow x1={150} y1={205} x2={300} y2={95} color={C.f} w={6.5} />
            <circle cx="150" cy="205" r="6" fill="#f3e6c4" />
            <Lbl x={225} y={226} s="F_1" color={C.a} size={22} w={60} />
            <Lbl x={122} y={150} s="F_2" color={C.b} size={22} w={60} />
            <Lbl x={338} y={96} s="F" color={C.f} size={26} w={50} />
          </g>

          {/* الساق والعزوم */}
          <g className="rock">
            <rect x="95" y="338" width="310" height="14" rx="6" fill="url(#hbeam)" stroke="#7a6a45" strokeWidth="2" />
            <Arrow x1={140} y1={298} x2={140} y2={334} color={C.a} w={5} />
            <Arrow x1={340} y1={262} x2={340} y2={334} color={C.b} w={5} />
            <Arrow x1={273} y1={226} x2={273} y2={334} color={C.f} w={6.5} />
          </g>
          <path d="M273 352 L252 388 L294 388 Z" fill="#ee7b3b" stroke="#f3e6c4" strokeWidth="3" strokeLinejoin="round" />
          <rect x="236" y="388" width="74" height="8" rx="4" fill="#f3e6c4" />

          {/* الشحنتان */}
          <g>
            <path className="dash-flow" d="M207 412 Q250 380 293 412" stroke="#f3e6c4" strokeOpacity=".7" fill="none" strokeWidth="2" />
            <path className="dash-flow" d="M207 430 Q250 464 293 430" stroke="#f3e6c4" strokeOpacity=".7" fill="none" strokeWidth="2" />
            <circle cx="185" cy="421" r="22" fill="#3a2d13" stroke="#f4b942" strokeWidth="4" />
            <circle cx="315" cy="421" r="22" fill="#12302b" stroke="#4cc2a8" strokeWidth="4" />
            <Lbl x={185} y={421} s="+" color={C.a} size={26} w={40} />
            <Lbl x={315} y={421} s="-" color={C.b} size={26} w={40} />
            <path className="pulse" d="M243 421l7-9-4 8 8-3-7 9 4-8z" fill="#f4b942" />
          </g>
        </g>

        {/* شارة IQ200 */}
        <g transform="rotate(10 410 92)">
          <circle cx="410" cy="92" r="40" fill="#ee7b3b" stroke="#f3e6c4" strokeWidth="4" />
          <circle cx="410" cy="92" r="33" fill="none" stroke="#1b1408" strokeWidth="1.5" strokeDasharray="3 3" />
          <text x="410" y="85" textAnchor="middle" fill="#1b1408" fontSize="15" fontWeight="700" style={{ direction: 'ltr' }}>IQ</text>
          <text x="410" y="110" textAnchor="middle" fill="#1b1408" fontSize="27" fontWeight="700" style={{ direction: 'ltr' }}>200</text>
        </g>
        {/* نجوم صغيرة */}
        <g fill="#f4b942">
          <path className="pulse" d="M80 120l5 11 11 5-11 5-5 11-5-11-11-5 11-5z" />
          <path className="pulse2" d="M430 360l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" opacity=".8" />
        </g>
      </svg>
      <span>
        <Tex s="F_1+F_2" />
      </span>
      <span>
        <Tex s="q_1" />
      </span>
      <span>
        <Tex s="\vec{F}" />
      </span>
      <span>
        <Tex s="q_2" />
      </span>
    </div>
  )
}
