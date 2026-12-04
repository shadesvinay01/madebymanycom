import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../utils/format';

interface BrandLogoProps {
  className?: string;
  showTagline?: boolean;
  onClick?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className,
  showTagline = false,
  onClick,
}) => {
  return (
    <Link
      to="/"
      onClick={onClick}
      className={cn('inline-flex items-center gap-3 group focus:outline-none', className)}
      aria-label="MADE BY MANY Home"
    >
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-300 group-hover:scale-105"
        aria-hidden="true"
      >
        <rect x="1" y="1" width="34" height="34" rx="10" fill="#54264F" />
        {/* Interlocking woven arches representing many creators and individuality */}
        <path
          d="M9 24V15C9 12.2386 11.2386 10 14 10C16.7614 10 19 12.2386 19 15V24"
          stroke="#FFF9F3"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M17 24V15C17 12.2386 19.2386 10 22 10C24.7614 10 27 12.2386 27 15V24"
          stroke="#F5DDE6"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle cx="18" cy="24" r="2.2" fill="#A9B9A1" />
        {/* Subtle prism thread along base */}
        <line x1="8" y1="29" x2="28" y2="29" stroke="url(#mbm_prism)" strokeWidth="1.6" strokeLinecap="round" />
        <defs>
          <linearGradient id="mbm_prism" x1="8" y1="29" x2="28" y2="29" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E69AA7" />
            <stop offset="0.33" stopColor="#DFCA7A" />
            <stop offset="0.66" stopColor="#A9B9A1" />
            <stop offset="1" stopColor="#9AB5DF" />
          </linearGradient>
        </defs>
      </svg>
      <div className="flex flex-col leading-none">
        <span className="font-serif text-lg sm:text-xl font-semibold tracking-[0.06em] text-[#54264F]">
          MADE BY MANY
        </span>
        {showTagline && (
          <span className="text-[10px] tracking-[0.14em] uppercase text-[#783D72] mt-1">
            Artisan Collective
          </span>
        )}
      </div>
    </Link>
  );
};
