import React, { useId } from 'react';
import type { Medicine } from '../types';

interface PillIllustrationProps {
  shape: Medicine['pillShape'];
  color: string;
  size?: number;
  className?: string;
}

/** Custom SVG tablet/caplet illustration with unique gradient IDs per instance. */
const PillIllustration: React.FC<PillIllustrationProps> = ({
  shape,
  color,
  size = 44,
  className = '',
}) => {
  const uid = useId();
  const gradId = `pill-grad-${uid}`;
  const strokeColor = '#94A3B8';
  const scoreColor = '#64748B';

  if (shape === 'round') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={gradId} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.1" />
          </radialGradient>
        </defs>
        <circle cx="24" cy="24" r="19" fill={color} stroke={strokeColor} strokeWidth="2" />
        <circle cx="24" cy="24" r="19" fill={`url(#${gradId})`} />
        <line
          x1="12"
          y1="24"
          x2="36"
          y2="24"
          stroke={scoreColor}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeOpacity="0.6"
        />
      </svg>
    );
  }

  if (shape === 'oval') {
    return (
      <svg
        width={size * 1.35}
        height={size}
        viewBox="0 0 64 48"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <ellipse cx="32" cy="24" rx="27" ry="15" fill={color} stroke={strokeColor} strokeWidth="2" />
        <ellipse cx="32" cy="24" rx="27" ry="15" fill={`url(#${gradId})`} />
        <line
          x1="32"
          y1="13"
          x2="32"
          y2="35"
          stroke={scoreColor}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeOpacity="0.55"
        />
      </svg>
    );
  }

  return (
    <svg
      width={size * 1.45}
      height={size}
      viewBox="0 0 68 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <rect
        x="5"
        y="11"
        width="58"
        height="26"
        rx="13"
        fill={color}
        stroke={strokeColor}
        strokeWidth="2"
      />
      <rect x="5" y="11" width="58" height="26" rx="13" fill={`url(#${gradId})`} />
      <line
        x1="34"
        y1="14"
        x2="34"
        y2="34"
        stroke={scoreColor}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeOpacity="0.5"
      />
    </svg>
  );
};

export default PillIllustration;
