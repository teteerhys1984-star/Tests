import React from "react";

export const WelcomeIllustration: React.FC<{ className?: string }> = ({
  className = "w-48 h-40",
}) => (
  <svg
    viewBox="0 0 240 190"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Soft pastel halo */}
    <circle cx="120" cy="98" r="78" fill="#FDF2F8" />
    <circle cx="120" cy="98" r="62" fill="#F5F3FF" />

    {/* Sparkles & Stars */}
    <path
      d="M44 52L47 60L55 63L47 66L44 74L41 66L33 63L41 60L44 52Z"
      fill="#FBBF24"
    />
    <path
      d="M196 48L198.5 54.5L205 57L198.5 59.5L196 66L193.5 59.5L187 57L193.5 54.5L196 48Z"
      fill="#F472B6"
    />
    <circle cx="188" cy="126" r="5" fill="#A78BFA" opacity="0.6" />
    <circle cx="50" cy="132" r="4" fill="#34D399" opacity="0.7" />

    {/* Cute Butterfly */}
    <g transform="translate(166 26) rotate(12)">
      <ellipse cx="12" cy="14" rx="10" ry="7" fill="#F472B6" opacity="0.9" />
      <ellipse cx="28" cy="14" rx="10" ry="7" fill="#F472B6" opacity="0.9" />
      <ellipse cx="14" cy="24" rx="7" ry="5" fill="#C084FC" opacity="0.9" />
      <ellipse cx="26" cy="24" rx="7" ry="5" fill="#C084FC" opacity="0.9" />
      <rect x="18.5" y="10" width="3" height="19" rx="1.5" fill="#4C1D95" />
    </g>

    {/* Open Storybook */}
    <path
      d="M54 80C54 74 59 70 65 70H116C118.2 70 120 71.8 120 74V138C115 134 104 132 64 132C58.5 132 54 127.5 54 122V80Z"
      fill="#FFFFFF"
      stroke="#A78BFA"
      strokeWidth="3"
    />
    <path
      d="M186 80C186 74 181 70 175 70H124C121.8 70 120 71.8 120 74V138C125 134 136 132 176 132C181.5 132 186 127.5 186 122V80Z"
      fill="#FFFFFF"
      stroke="#F472B6"
      strokeWidth="3"
    />
    {/* Book cover rim */}
    <path
      d="M48 84V128C48 134 52.5 139 58.5 139H116C118 141 122 141 124 139H181.5C187.5 139 192 134 192 128V84"
      stroke="#EC4899"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    {/* Book lines */}
    <path d="M68 86H104M68 97H104M68 108H96" stroke="#C4B5FD" strokeWidth="3" strokeLinecap="round" />
    <path d="M136 86H172M136 97H172M136 108H162" stroke="#F9A8D4" strokeWidth="3" strokeLinecap="round" />
    {/* Bookmark ribbon */}
    <path d="M120 137V156L125 151L130 156V137" fill="#FBBF24" />

    {/* Friendly Pencil */}
    <g transform="translate(74 34) rotate(-22)">
      <rect x="0" y="0" width="54" height="12" rx="3" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
      <rect x="0" y="0" width="10" height="12" rx="2" fill="#F472B6" stroke="#B45309" strokeWidth="2" />
      <polygon points="54,0 66,6 54,12" fill="#FDE68A" stroke="#B45309" strokeWidth="2" strokeLinejoin="round" />
      <polygon points="62,4 66,6 62,8" fill="#4C1D95" />
    </g>

    {/* Little Flower */}
    <g transform="translate(46 144)">
      <circle cx="8" cy="4" r="4" fill="#F9A8D4" />
      <circle cx="12" cy="8" r="4" fill="#F9A8D4" />
      <circle cx="8" cy="12" r="4" fill="#F9A8D4" />
      <circle cx="4" cy="8" r="4" fill="#F9A8D4" />
      <circle cx="8" cy="8" r="3" fill="#FBBF24" />
    </g>
  </svg>
);

export const CelebrationIllustration: React.FC<{ className?: string }> = ({
  className = "w-28 h-28",
}) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="60" cy="60" r="54" fill="#FDF2F8" />
    <circle cx="60" cy="60" r="44" fill="#FEF3C7" opacity="0.65" />
    <path
      d="M60 22L68.5 39.2L87.5 42L73.7 55.4L77 74.3L60 65.4L43 74.3L46.3 55.4L32.5 42L51.5 39.2L60 22Z"
      fill="#FBBF24"
      stroke="#D97706"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path d="M48 76L41 102L54 95L60 105V74" fill="#EC4899" />
    <path d="M72 76L79 102L66 95L60 105V74" fill="#8B5CF6" />
    <circle cx="24" cy="34" r="4" fill="#F472B6" />
    <circle cx="96" cy="34" r="4" fill="#A78BFA" />
    <circle cx="92" cy="86" r="3.5" fill="#34D399" />
    <circle cx="28" cy="84" r="3.5" fill="#FBBF24" />
  </svg>
);

export const WhatsAppIcon: React.FC<{ className?: string }> = ({
  className = "w-5 h-5",
}) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M16 3C8.82 3 3 8.82 3 16C3 18.46 3.69 20.76 4.88 22.72L3.25 28.75L9.44 27.15C11.35 28.23 13.6 28.85 16 28.85C23.18 28.85 29 23.03 29 15.85C29 8.67 23.18 3 16 3Z"
      fill="#25D366"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M22.58 19.38C22.24 19.21 20.57 18.39 20.26 18.28C19.95 18.17 19.72 18.11 19.49 18.45C19.27 18.79 18.62 19.55 18.42 19.78C18.23 20.01 18.03 20.04 17.69 19.87C17.35 19.7 16.26 19.34 14.97 18.19C13.97 17.3 13.29 16.19 13.09 15.85C12.9 15.51 13.07 15.33 13.24 15.16C13.39 15.01 13.58 14.77 13.75 14.57C13.92 14.37 13.97 14.23 14.09 14.01C14.2 13.78 14.15 13.58 14.06 13.41C13.98 13.24 13.3 11.57 13.02 10.89C12.75 10.23 12.47 10.32 12.26 10.31C12.06 10.3 11.83 10.3 11.61 10.3C11.38 10.3 11.01 10.38 10.7 10.72C10.39 11.06 9.51 11.88 9.51 13.55C9.51 15.22 10.73 16.84 10.9 17.07C11.07 17.3 13.3 20.73 16.71 22.2C17.52 22.55 18.15 22.76 18.65 22.92C19.46 23.18 20.21 23.14 20.79 23.05C21.45 22.95 22.81 22.22 23.09 21.43C23.38 20.64 23.38 19.96 23.29 19.82C23.21 19.67 22.92 19.55 22.58 19.38Z"
      fill="#FFFFFF"
    />
  </svg>
);
