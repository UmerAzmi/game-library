import { useId } from 'react';

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'h-9 w-9' }: BrandLogoProps) {
  const rawId = useId();
  const id = rawId.replace(/:/g, '');

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="12" y1="8" x2="116" y2="122" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#141e2e" />
          <stop offset="55%" stopColor="#0b1019" />
          <stop offset="100%" stopColor="#070a10" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="50%" cy="22%" r="65%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="128" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.88" />
          <stop offset="48%" stopColor="#334155" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#34d399" stopOpacity="0.68" />
        </linearGradient>
        <linearGradient id={`${id}-arc`} x1="30" y1="28" x2="98" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id={`${id}-play`} x1="50" y1="30" x2="88" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="52%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>

      <rect x="4" y="4" width="120" height="120" rx="30" fill={`url(#${id}-bg)`} />
      <rect x="4" y="4" width="120" height="120" rx="30" fill={`url(#${id}-glow)`} />
      <rect x="5.5" y="5.5" width="117" height="117" rx="28.5" stroke={`url(#${id}-rim)`} strokeWidth="3" />

      <path
        d="M33 34v31c0 17.12 13.88 31 31 31s31-13.88 31-31v-3"
        stroke={`url(#${id}-arc)`}
        strokeWidth="13"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M55 28.5c0-3.3 3.6-5.3 6.4-3.5l24.2 15.2c2.6 1.6 2.6 5.4 0 7L61.4 62.4c-2.8 1.8-6.4-.2-6.4-3.5V28.5Z"
        fill={`url(#${id}-play)`}
      />
      <path
        d="M60 32.2 76.8 42.8 60 46.8V32.2Z"
        fill="#ffffff"
        fillOpacity="0.3"
      />
    </svg>
  );
}
