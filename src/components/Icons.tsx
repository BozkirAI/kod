import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

const baseProps = (size: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true as const,
  className: className ? `icon ${className}` : 'icon'
});

export const IconPlay: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)} style={{ transform: 'translateX(0.5px)' }}>
    <polygon points="4.5,2.75 13,8 4.5,13.25" fill="currentColor" stroke="none" />
  </svg>
);

export const IconPause: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="3.5" y="3" width="3" height="10" rx="0.5" fill="currentColor" stroke="none" />
    <rect x="9.5" y="3" width="3" height="10" rx="0.5" fill="currentColor" stroke="none" />
  </svg>
);

export const IconCheck: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M3 8.5L6.5 12L13 4.5" />
  </svg>
);

export const IconClose: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" />
  </svg>
);

export const IconChevronLeft: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M10 3.5L5.5 8L10 12.5" />
  </svg>
);

export const IconChevronRight: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M6 3.5L10.5 8L6 12.5" />
  </svg>
);

export const IconReset: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M3 7.5A5 5 0 1 1 4.4 11.2" />
    <path d="M3 3.5V7.5H7" />
  </svg>
);

export const IconCopy: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="5.5" y="5.5" width="8" height="8" rx="1.2" />
    <path d="M10.5 5.5V3.7C10.5 3 10 2.5 9.3 2.5H3.7C3 2.5 2.5 3 2.5 3.7V9.3C2.5 10 3 10.5 3.7 10.5H5.5" />
  </svg>
);

export const IconSpark: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M8 2V14M2 8H14M4 4L12 12M12 4L4 12" />
  </svg>
);

export const IconSliders: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M2.5 4.5H13.5M2.5 8H13.5M2.5 11.5H13.5" />
    <circle cx="5.5" cy="4.5" r="1.4" fill="var(--bg)" />
    <circle cx="10.5" cy="8" r="1.4" fill="var(--bg)" />
    <circle cx="6.5" cy="11.5" r="1.4" fill="var(--bg)" />
  </svg>
);

export const IconBug: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="5" y="5" width="6" height="7" rx="3" />
    <path d="M6.5 3L5.5 5M9.5 3L10.5 5M2.5 7.5H5M11 7.5H13.5M3 10.5L5.2 9.5M13 10.5L10.8 9.5" />
  </svg>
);

export const IconArrowRight: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M3 8H13M9 4L13 8L9 12" />
  </svg>
);

export const IconCode: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M5.5 4.5L2 8L5.5 11.5M10.5 4.5L14 8L10.5 11.5M9 3L7 13" />
  </svg>
);

export const IconDatabase: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <ellipse cx="8" cy="4" rx="5" ry="2" />
    <path d="M3 4V12C3 13.1 5.2 14 8 14C10.8 14 13 13.1 13 12V4" />
    <path d="M3 8C3 9.1 5.2 10 8 10C10.8 10 13 9.1 13 8" />
  </svg>
);

export const IconGlobe: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="8" cy="8" r="5.5" />
    <path d="M2.5 8H13.5M8 2.5C9.7 4.2 10.5 6 10.5 8C10.5 10 9.7 11.8 8 13.5C6.3 11.8 5.5 10 5.5 8C5.5 6 6.3 4.2 8 2.5Z" />
  </svg>
);

export const IconDownload: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M8 2.5V10M5 7.5L8 10.5L11 7.5M3 13H13" />
  </svg>
);

export const IconPalette: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="8" cy="8" r="5.5" />
    <circle cx="6" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    <circle cx="9.5" cy="5.8" r="0.8" fill="currentColor" stroke="none" />
    <circle cx="10.5" cy="9" r="0.8" fill="currentColor" stroke="none" />
    <circle cx="6.5" cy="10" r="0.8" fill="currentColor" stroke="none" />
  </svg>
);

export const IconCpu: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="4.5" y="4.5" width="7" height="7" rx="1" />
    <path d="M6.5 2V4.5M9.5 2V4.5M6.5 11.5V14M9.5 11.5V14M2 6.5H4.5M2 9.5H4.5M11.5 6.5H14M11.5 9.5H14" />
  </svg>
);

export const IconSidebar: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="2" y="2.5" width="12" height="11" rx="1.5" />
    <path d="M6 2.5V13.5" />
  </svg>
);

export const IconStep: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M3 4.5H9.5M3 8H13M3 11.5H9.5" />
    <circle cx="12" cy="4.5" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);

export const IconQr: React.FC<IconProps> = ({ size = 14, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="2.5" y="2.5" width="4.5" height="4.5" rx="0.6" />
    <rect x="9" y="2.5" width="4.5" height="4.5" rx="0.6" />
    <rect x="2.5" y="9" width="4.5" height="4.5" rx="0.6" />
    <path d="M9.5 9.5H11V11H9.5ZM12 9.5H13.5V13.5H9.5V12" />
  </svg>
);
