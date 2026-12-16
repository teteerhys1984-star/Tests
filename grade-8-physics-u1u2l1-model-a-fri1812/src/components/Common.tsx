import { useState } from 'react';
import { isMuted, setMutedPref } from '../lib/store';

export function LogoIcon({ size = 30 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <circle cx="16" cy="16" r="3.2" fill="#f59e0b" />
      <g fill="none" stroke="#7dd3e8" strokeWidth="1.7">
        <ellipse cx="16" cy="16" rx="13" ry="5.2" />
        <ellipse cx="16" cy="16" rx="13" ry="5.2" transform="rotate(60 16 16)" />
        <ellipse cx="16" cy="16" rx="13" ry="5.2" transform="rotate(120 16 16)" />
      </g>
    </svg>
  );
}

export function MuteButton({ light }: { light?: boolean }) {
  const [muted, setMuted] = useState(isMuted());
  return (
    <button
      type="button"
      className={`icon-btn ${light ? 'light' : ''}`}
      aria-pressed={muted}
      aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
      title={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
      onClick={() => {
        setMutedPref(!muted);
        setMuted(!muted);
      }}
    >
      {muted ? (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9 9 0 0 1 0 13" />
        </svg>
      )}
    </button>
  );
}
