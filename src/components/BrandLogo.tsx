import React from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 56, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cpLogoGrad" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#078FE0" />
          <stop offset="100%" stopColor="#0755CC" />
        </linearGradient>
      </defs>
      <rect width="80" height="80" rx="20" fill="url(#cpLogoGrad)" />
      <g opacity="0.22" stroke="#FFFFFF" strokeWidth="1.5">
        <rect x="14" y="14" width="15" height="15" rx="4" />
        <rect x="32.5" y="14" width="15" height="15" rx="4" />
        <rect x="51" y="14" width="15" height="15" rx="4" />
        <rect x="14" y="32.5" width="15" height="15" rx="4" />
        <rect x="32.5" y="32.5" width="15" height="15" rx="4" />
        <rect x="51" y="32.5" width="15" height="15" rx="4" />
        <rect x="14" y="51" width="15" height="15" rx="4" />
        <rect x="32.5" y="51" width="15" height="15" rx="4" />
        <rect x="51" y="51" width="15" height="15" rx="4" />
      </g>
      <path
        d="M21.5 21.5 H58.5 V40 H21.5 V58.5 H58.5"
        stroke="#FFFFFF"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="21.5" cy="21.5" r="6.5" fill="#111111" stroke="#FFFFFF" strokeWidth="1.5" />
      <text
        x="21.5"
        y="24"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="7"
        fontWeight="800"
        fontFamily="sans-serif"
      >
        1
      </text>
      <circle cx="40" cy="40" r="6" fill="#111111" stroke="#FFFFFF" strokeWidth="1.5" />
      <text
        x="40"
        y="42.4"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="6.5"
        fontWeight="800"
        fontFamily="sans-serif"
      >
        2
      </text>
      <circle cx="58.5" cy="58.5" r="6.5" fill="#111111" stroke="#FFFFFF" strokeWidth="1.5" />
      <text
        x="58.5"
        y="61"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="7"
        fontWeight="800"
        fontFamily="sans-serif"
      >
        3
      </text>
    </svg>
  );
};
