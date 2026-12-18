/** Analogue clock picture used in the telling-the-time question. */
export default function Clock({ h, m, label }: { h: number; m: number; label?: string }) {
  const hourAngle = (h % 12) * 30 + m * 0.5;
  const minAngle = m * 6;
  const nums = Array.from({ length: 12 }, (_, i) => i + 1);
  return (
    <svg viewBox="0 0 120 120" className="h-32 w-32 shrink-0 sm:h-36 sm:w-36" role="img" aria-label={label ?? "A clock"}>
      <circle cx="60" cy="60" r="56" fill="#fff" stroke="#6d4fd0" strokeWidth="5" />
      <circle cx="60" cy="60" r="50" fill="#fff8e1" stroke="#e9defc" strokeWidth="2" />
      {Array.from({ length: 60 }, (_, i) => {
        const a = (i * 6 * Math.PI) / 180;
        const long = i % 5 === 0;
        const r1 = long ? 44 : 47;
        return (
          <line
            key={i}
            x1={60 + Math.sin(a) * r1}
            y1={60 - Math.cos(a) * r1}
            x2={60 + Math.sin(a) * 50}
            y2={60 - Math.cos(a) * 50}
            stroke="#5a4f85"
            strokeWidth={long ? 1.8 : 0.8}
          />
        );
      })}
      {nums.map((n) => {
        const a = (n * 30 * Math.PI) / 180;
        return (
          <text key={n} x={60 + Math.sin(a) * 36} y={60 - Math.cos(a) * 36 + 4.5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#2f2557">
            {n}
          </text>
        );
      })}
      <line x1="60" y1="60" x2="60" y2="34" stroke="#e0508f" strokeWidth="5" strokeLinecap="round" transform={`rotate(${hourAngle} 60 60)`} />
      <line x1="60" y1="60" x2="60" y2="19" stroke="#2f2557" strokeWidth="3" strokeLinecap="round" transform={`rotate(${minAngle} 60 60)`} />
      <circle cx="60" cy="60" r="4.5" fill="#2f2557" />
    </svg>
  );
}
