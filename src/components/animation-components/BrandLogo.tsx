import React, { useId } from 'react';

interface BrandLogoProps {
  className?: string;
  style?: React.CSSProperties;
  variant?: 'dark' | 'light';
  'aria-label'?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = 'ss-brand-logo--default',
  style,
  variant = 'dark',
  'aria-label': ariaLabel = 'SurveySail',
}) => {
  const uid = useId();
  const clipId = `surveysail-clip-${uid}`;
  const skyGradId = `surveysail-sky-${uid}`;
  const waterGradId = `surveysail-water-${uid}`;

  return (
    <div
      className={`ss-brand-logo ${className}`}
      style={style}
      role="img"
      aria-label={ariaLabel}
    >
      <svg
        viewBox="0 0 40 40"
        className="ss-brand-svg"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect width="40" height="40" rx="10" />
          </clipPath>
          <linearGradient id={skyGradId} x1="20" y1="0" x2="20" y2="27" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1D3557" />
            <stop offset="100%" stopColor="#31597C" />
          </linearGradient>
          <linearGradient id={waterGradId} x1="20" y1="26" x2="20" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A8DADC" />
            <stop offset="45%" stopColor="#457B9D" />
            <stop offset="100%" stopColor="#1D3557" />
          </linearGradient>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          {/* Deep Arctic Navy Sky */}
          <rect width="40" height="27" fill={`url(#${skyGradId})`} />

          {/* Sculpted White Iceberg Behind the Yacht */}
          <path
            d="M-2 27 L4 18 L10 19 L17 11.5 L25 13 L33 17.5 L42 22 L42 27 Z"
            fill="#F1FAEE"
          />
          {/* Subtle Iceberg Shaded Facet */}
          <path
            d="M17 11.5 L25 13 L33 17.5 L42 22 L42 27 L21 27 L23 19 Z"
            fill="#A8DADC"
            opacity="0.55"
          />

          {/* Calm Polar Water Horizon */}
          <rect y="26.5" width="40" height="13.5" fill={`url(#${waterGradId})`} />

          {/* Crimson Sail Reflection on the Water */}
          <path
            d="M13.5 28.5 L20 38 L25.5 28.5 Z"
            fill="#E63946"
            opacity="0.52"
          />
          {/* Subtle Horizontal Water Ripples Cutting Across Reflection */}
          <rect x="11" y="30.5" width="18" height="0.9" rx="0.45" fill="#F1FAEE" opacity="0.45" />
          <rect x="14" y="33.2" width="12" height="0.8" rx="0.4" fill="#A8DADC" opacity="0.55" />
          <rect x="16.5" y="35.7" width="7" height="0.75" rx="0.35" fill="#1D3557" opacity="0.45" />

          {/* Tall Main Crimson Sail (Left) */}
          <path
            d="M19.3 6.5 L12 24.4 L19.3 24.4 Z"
            fill="#E63946"
          />
          {/* Secondary Crimson Foresail (Right, Slightly Deeper for Depth) */}
          <path
            d="M21 9.5 L27.6 24.4 L21 24.4 Z"
            fill="#C82333"
          />
          {/* Crisp Mast */}
          <rect x="19.6" y="6" width="1.1" height="19.2" rx="0.55" fill="#F1FAEE" />

          {/* Sleek Yacht Hull with Signature Crimson Stern Stripe */}
          <path
            d="M11 25.2 L29.2 25.2 L27.5 27.4 L12.4 27.4 Z"
            fill="#1D3557"
          />
          <path
            d="M11.6 25.9 L19.5 25.9 L19.5 27.1 L12.4 27.1 Z"
            fill="#E63946"
          />
        </g>

        {/* Crisp Subtle Frame Border */}
        <rect
          x="0.5"
          y="0.5"
          width="39"
          height="39"
          rx="9.5"
          stroke={variant === 'light' ? '#A8DADC' : '#1D3557'}
          strokeOpacity={variant === 'light' ? '0.35' : '0.15'}
        />
      </svg>

      <span
        className={`ss-brand-wordmark ${
          variant === 'light' ? 'ss-brand-wordmark--light' : 'ss-brand-wordmark--dark'
        }`}
      >
        Survey
        <span
          className={
            variant === 'light' ? 'ss-brand-accent--light' : 'ss-brand-accent--dark'
          }
        >
          Sail
        </span>
      </span>
    </div>
  );
};
