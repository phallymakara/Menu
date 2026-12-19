import type { FC, SVGProps } from 'react'

export type BrandIconProps = SVGProps<SVGSVGElement> & {
  size?: number | string
  strokeWidth?: number | string
}

const Base: FC<BrandIconProps> = ({
  size,
  className = 'w-5 h-5',
  strokeWidth = 1.8,
  children,
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
    {...props}
  >
    {children}
  </svg>
)

// =============================================================================
// Micro UI & Directional Controls (Crisp rounded strokes, high contrast on buttons)
// =============================================================================

export const X: FC<BrandIconProps> = (props) => (
  <Base strokeWidth={2} {...props}>
    <path d="M6.5 6.5 17.5 17.5" />
    <path d="M17.5 6.5 6.5 17.5" />
  </Base>
)

export const Check: FC<BrandIconProps> = (props) => (
  <Base strokeWidth={2.2} {...props}>
    <path d="M4.8 12.6 9.6 17.4 19.2 6.8" />
  </Base>
)

export const Plus: FC<BrandIconProps> = (props) => (
  <Base strokeWidth={2.1} {...props}>
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  </Base>
)

export const Minus: FC<BrandIconProps> = (props) => (
  <Base strokeWidth={2.1} {...props}>
    <path d="M5.5 12h13" />
  </Base>
)

export const ChevronUp: FC<BrandIconProps> = (props) => (
  <Base strokeWidth={2} {...props}>
    <path d="M6 15l6-6 6 6" />
  </Base>
)

export const ChevronDown: FC<BrandIconProps> = (props) => (
  <Base strokeWidth={2} {...props}>
    <path d="M6 9l6 6 6-6" />
  </Base>
)

export const ChevronLeft: FC<BrandIconProps> = (props) => (
  <Base strokeWidth={2} {...props}>
    <path d="M15 6l-6 6 6 6" />
  </Base>
)

export const ChevronRight: FC<BrandIconProps> = (props) => (
  <Base strokeWidth={2} {...props}>
    <path d="M9 6l6 6-6 6" />
  </Base>
)

export const ArrowLeft: FC<BrandIconProps> = (props) => (
  <Base strokeWidth={2} {...props}>
    <path d="M19 12H5.5" />
    <path d="M11 6.2 5 12l6 5.8" />
  </Base>
)

export const ArrowRight: FC<BrandIconProps> = (props) => (
  <Base strokeWidth={2} {...props}>
    <path d="M5 12h13.5" />
    <path d="M13 6.2 19 12l-6 5.8" />
  </Base>
)

export const ArrowUpRight: FC<BrandIconProps> = (props) => (
  <Base strokeWidth={2} {...props}>
    <path d="M7.5 16.5 16.5 7.5" />
    <path d="M8.8 7.5h7.7v7.7" />
  </Base>
)

export const ArrowLeftRight: FC<BrandIconProps> = (props) => (
  <Base strokeWidth={1.85} {...props}>
    <rect x="2.5" y="4.5" width="19" height="15" rx="4" fill="currentColor" fillOpacity="0.08" stroke="none" />
    <path d="M7 9h10.5M14.5 6l3 3-3 3" />
    <path d="M17 15H6.5M9.5 12l-3 3 3 3" />
  </Base>
)

export const ArrowRightLeft: FC<BrandIconProps> = (props) => (
  <ArrowLeftRight {...props} />
)

export const MoreHorizontal: FC<BrandIconProps> = (props) => (
  <Base strokeWidth={0} {...props}>
    <circle cx="5.5" cy="12" r="2" fill="currentColor" />
    <circle cx="12" cy="12" r="2" fill="currentColor" opacity="0.65" />
    <circle cx="18.5" cy="12" r="2" fill="currentColor" />
  </Base>
)

export const MoreVertical: FC<BrandIconProps> = (props) => (
  <Base strokeWidth={0} {...props}>
    <circle cx="12" cy="5.5" r="2" fill="currentColor" />
    <circle cx="12" cy="12" r="2" fill="currentColor" opacity="0.65" />
    <circle cx="12" cy="18.5" r="2" fill="currentColor" />
  </Base>
)

export const Menu: FC<BrandIconProps> = (props) => (
  <Base strokeWidth={2} {...props}>
    <path d="M4.5 6.8h15" />
    <path d="M4.5 12h11" />
    <path d="M4.5 17.2h15" />
    <circle cx="18.8" cy="12" r="1.2" fill="currentColor" stroke="none" />
  </Base>
)

export const Loader2: FC<BrandIconProps> = (props) => (
  <Base strokeWidth={2.2} {...props}>
    <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeOpacity="0.22" />
    <path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5" />
    <circle cx="20.5" cy="12" r="1.2" fill="currentColor" stroke="none" />
  </Base>
)

export const Delete: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M8.4 5.5H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8.4a2 2 0 0 1-1.5-.7L3 12l3.9-5.8a2 2 0 0 1 1.5-.7Z"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <path d="m11.5 9.8 4.4 4.4M15.9 9.8l-4.4 4.4" />
  </Base>
)

// =============================================================================
// Status, Alerts & Verification
// =============================================================================

export const AlertCircle: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.14" />
    <path d="M12 7.5v5.2" strokeWidth={2.1} />
    <circle cx="12" cy="16.2" r="1.15" fill="currentColor" stroke="none" />
  </Base>
)

export const AlertTriangle: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M10.4 4.2 3.2 17a1.9 1.9 0 0 0 1.6 2.8h14.4a1.9 1.9 0 0 0 1.6-2.8L13.6 4.2a1.85 1.85 0 0 0-3.2 0Z"
      fill="currentColor"
      fillOpacity="0.15"
    />
    <path d="M12 9.4v4.3" strokeWidth={2} />
    <circle cx="12" cy="16.5" r="1.05" fill="currentColor" stroke="none" />
  </Base>
)

export const CheckCircle: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.14" />
    <path d="m8.2 12.2 2.6 2.6 5.2-5.4" strokeWidth={2.1} />
  </Base>
)

export const CheckCircle2: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="9.2" fill="currentColor" fillOpacity="0.16" />
    <path d="m8.2 12.3 2.5 2.5 5.1-5.2" strokeWidth={2.1} />
    <circle cx="18.6" cy="5.6" r="1.3" fill="currentColor" stroke="none" />
  </Base>
)

export const XCircle: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.14" />
    <path d="m9.1 9.1 5.8 5.8M14.9 9.1l-5.8 5.8" strokeWidth={2} />
  </Base>
)

export const Info: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.14" />
    <circle cx="12" cy="8" r="1.15" fill="currentColor" stroke="none" />
    <path d="M12 11.2v5.3" strokeWidth={2.1} />
  </Base>
)

export const Ban: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.12" />
    <path d="M6.2 6.2 17.8 17.8" strokeWidth={2} />
  </Base>
)

export const Shield: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M12 3.2 4.8 6.2v5.6c0 4.6 3.1 7.8 7.2 9.2 4.1-1.4 7.2-4.6 7.2-9.2V6.2L12 3.2Z"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <path d="M12 7.2v9.6" strokeOpacity="0.45" />
    <circle cx="12" cy="11.2" r="1.6" fill="currentColor" stroke="none" />
  </Base>
)

export const ShieldCheck: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M12 3.2 4.8 6.2v5.6c0 4.6 3.1 7.8 7.2 9.2 4.1-1.4 7.2-4.6 7.2-9.2V6.2L12 3.2Z"
      fill="currentColor"
      fillOpacity="0.15"
    />
    <path d="m8.8 12.1 2.2 2.2 4.4-4.6" strokeWidth={2.05} />
  </Base>
)

export const ShieldAlert: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M12 3.2 4.8 6.2v5.6c0 4.6 3.1 7.8 7.2 9.2 4.1-1.4 7.2-4.6 7.2-9.2V6.2L12 3.2Z"
      fill="currentColor"
      fillOpacity="0.15"
    />
    <path d="M12 8.2v4.1" strokeWidth={2.05} />
    <circle cx="12" cy="15.3" r="1.05" fill="currentColor" stroke="none" />
  </Base>
)

export const Sparkles: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M12 3.5c.6 4.1 2.3 5.8 6.5 6.5-4.2.7-5.9 2.4-6.5 6.5-.6-4.1-2.3-5.8-6.5-6.5 4.2-.7 5.9-2.4 6.5-6.5Z"
      fill="currentColor"
      fillOpacity="0.2"
    />
    <path
      d="M18.2 15.2c.25 1.5.9 2.1 2.4 2.4-1.5.25-2.15.9-2.4 2.4-.25-1.5-.9-2.15-2.4-2.4 1.5-.3 2.15-.9 2.4-2.4Z"
      fill="currentColor"
      stroke="none"
    />
    <circle cx="5.8" cy="5.8" r="1.25" fill="currentColor" stroke="none" />
  </Base>
)

export const Flame: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M12.2 3c.6 3.4 4.8 5.2 4.8 10.2a5.8 5.8 0 1 1-11.6 0c0-2.6 1.4-4.7 3-6.1.2 1.6 1.1 2.4 1.8 2.6-.4-2.4.5-4.8 2-6.7Z"
      fill="currentColor"
      fillOpacity="0.18"
    />
    <path d="M12 19a2.4 2.4 0 0 0 2.4-2.4c0-1.6-1.4-2.5-2.1-3.8-.7 1.3-2.1 2.2-2.1 3.8A2.4 2.4 0 0 0 12 19Z" fill="currentColor" fillOpacity="0.3" stroke="none" />
  </Base>
)

// =============================================================================
// Actions & Editing
// =============================================================================

export const Search: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="10.8" cy="10.8" r="6.6" fill="currentColor" fillOpacity="0.12" />
    <path d="m15.7 15.7 4.4 4.4" strokeWidth={2.1} />
    <path d="M8.3 8.8a3.2 3.2 0 0 1 2.9-1.2" strokeOpacity="0.55" />
  </Base>
)

export const Trash2: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M5.6 7.4h12.8l-1 11.7a2 2 0 0 1-2 1.8H8.6a2 2 0 0 1-2-1.8L5.6 7.4Z"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <path d="M4 7.4h16M9.5 7.4V5.2a1.5 1.5 0 0 1 1.5-1.5h2a1.5 1.5 0 0 1 1.5 1.5v2.2" />
    <path d="M10.1 11.5v5M13.9 11.5v5" />
  </Base>
)

export const Pencil: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="m15.2 4.8 4 4L9.4 18.6l-4.9 1.1 1.1-4.9 9.6-10Z"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <path d="m13.2 6.8 4 4" />
    <circle cx="18.6" cy="5.2" r="1.2" fill="currentColor" stroke="none" opacity="0.5" />
  </Base>
)

export const Edit2: FC<BrandIconProps> = (props) => (
  <Pencil {...props} />
)

export const Edit3: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path d="M12.5 19.5h7.2" strokeWidth={2} />
    <path
      d="m15.3 4.8 3.9 3.9-9.1 9.1-4.7 1 1-4.7 8.9-9.3Z"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <path d="m13.4 6.7 3.9 3.9" />
  </Base>
)

export const Copy: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <rect x="8.6" y="8.6" width="11.2" height="11.6" rx="2.6" fill="currentColor" fillOpacity="0.16" />
    <path d="M15.4 8.6V6.4a2.4 2.4 0 0 0-2.4-2.4H6.4A2.4 2.4 0 0 0 4 6.4v6.8a2.4 2.4 0 0 0 2.4 2.4h2.2" />
  </Base>
)

export const Download: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path d="M4.5 15.8v1.9A2.6 2.6 0 0 0 7.1 20.3h9.8a2.6 2.6 0 0 0 2.6-2.6v-1.9" />
    <rect x="6" y="15.8" width="12" height="3.2" rx="1" fill="currentColor" fillOpacity="0.14" stroke="none" />
    <path d="M12 4.2v10.3" strokeWidth={2} />
    <path d="m8.1 11.1 3.9 3.9 3.9-3.9" strokeWidth={2} />
  </Base>
)

export const Upload: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path d="M4.5 15.8v1.9A2.6 2.6 0 0 0 7.1 20.3h9.8a2.6 2.6 0 0 0 2.6-2.6v-1.9" />
    <rect x="6" y="15.8" width="12" height="3.2" rx="1" fill="currentColor" fillOpacity="0.14" stroke="none" />
    <path d="M12 14.5V4.2" strokeWidth={2} />
    <path d="m8.1 7.9 3.9-3.9 3.9 3.9" strokeWidth={2} />
  </Base>
)

export const RefreshCw: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="7.5" fill="currentColor" fillOpacity="0.08" stroke="none" />
    <path d="M20 6.5v4.2h-4.2" />
    <path d="M4 17.5v-4.2h4.2" />
    <path d="M6.1 9.6A6.9 6.9 0 0 1 17.4 7.4L20 10.7" />
    <path d="M17.9 14.4a6.9 6.9 0 0 1-11.3 2.2L4 13.3" />
  </Base>
)

export const RotateCcw: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="7.5" fill="currentColor" fillOpacity="0.08" stroke="none" />
    <path d="M4.2 5.4v4.8H9" />
    <path d="M5.6 14.6a7.1 7.1 0 1 0 1.2-6.8L4.2 10.2" />
    <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
  </Base>
)

export const Send: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M20.6 3.4 3.4 10.1a.8.8 0 0 0 .1 1.5l6.6 2.3 2.3 6.6a.8.8 0 0 0 1.5.1l6.7-17.2Z"
      fill="currentColor"
      fillOpacity="0.16"
    />
    <path d="M20.4 3.6 10.1 13.9" />
  </Base>
)

export const ExternalLink: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <rect x="4" y="6.8" width="13.2" height="13.2" rx="3" fill="currentColor" fillOpacity="0.1" stroke="none" />
    <path d="M14.2 4H20v5.8M11 13l8.8-8.8" />
    <path d="M18.2 13.5v4.3a2.2 2.2 0 0 1-2.2 2.2H6.2A2.2 2.2 0 0 1 4 17.8V8a2.2 2.2 0 0 1 2.2-2.2h4.3" />
  </Base>
)

export const Link2: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path d="M9.6 16.4H7.4a4.4 4.4 0 0 1 0-8.8h2.2" />
    <path d="M14.4 7.6h2.2a4.4 4.4 0 1 1 0 8.8h-2.2" />
    <path d="M8.8 12h6.4" strokeWidth={2} />
    <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
  </Base>
)

export const Archive: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <rect x="3.2" y="4.2" width="17.6" height="4.4" rx="1.5" fill="currentColor" fillOpacity="0.2" />
    <path
      d="M4.8 8.6v9.2a2.2 2.2 0 0 0 2.2 2.2h10a2.2 2.2 0 0 0 2.2-2.2V8.6"
      fill="currentColor"
      fillOpacity="0.09"
    />
    <path d="M9.8 12.6h4.4" strokeWidth={2} />
  </Base>
)

export const GitCompare: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="6.2" cy="6.2" r="2.6" fill="currentColor" fillOpacity="0.18" />
    <circle cx="17.8" cy="17.8" r="2.6" fill="currentColor" fillOpacity="0.18" />
    <path d="M6.2 8.8v6.2a2.8 2.8 0 0 0 2.8 2.8h4.2" />
    <path d="m11.4 15.6 2.2 2.2-2.2 2.2" />
    <path d="M17.8 15.2V9A2.8 2.8 0 0 0 15 6.2h-4.2" />
    <path d="m12.6 4-2.2 2.2 2.2 2.2" />
  </Base>
)

export const Settings2: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path d="M4.5 7.5h15M4.5 16.5h15" />
    <circle cx="9.2" cy="7.5" r="2.6" fill="currentColor" fillOpacity="0.2" />
    <circle cx="14.8" cy="16.5" r="2.6" fill="currentColor" fillOpacity="0.2" />
  </Base>
)

export const SlidersHorizontal: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path d="M4 6.2h16M4 12h16M4 17.8h16" />
    <circle cx="8.5" cy="6.2" r="2.2" fill="currentColor" fillOpacity="0.22" />
    <circle cx="15.5" cy="12" r="2.2" fill="currentColor" fillOpacity="0.22" />
    <circle cx="10.2" cy="17.8" r="2.2" fill="currentColor" fillOpacity="0.22" />
  </Base>
)

export const Printer: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path d="M7.2 8.4V4.5a1.5 1.5 0 0 1 1.5-1.5h6.6a1.5 1.5 0 0 1 1.5 1.5v3.9" />
    <rect x="3.5" y="8.4" width="17" height="7.6" rx="2.4" fill="currentColor" fillOpacity="0.15" />
    <rect x="7" y="13.4" width="10" height="7" rx="1.4" fill="currentColor" fillOpacity="0.08" />
    <path d="M9.6 16.6h4.8" />
    <circle cx="17.2" cy="11.2" r="1" fill="currentColor" stroke="none" />
  </Base>
)

// =============================================================================
// Auth, Security & Communication
// =============================================================================

export const Lock: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <rect x="5" y="10.4" width="14" height="10" rx="2.8" fill="currentColor" fillOpacity="0.15" />
    <path d="M8.2 10.4V7.6a3.8 3.8 0 0 1 7.6 0v2.8" />
    <circle cx="12" cy="15.2" r="1.4" fill="currentColor" stroke="none" />
  </Base>
)

export const Key: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="8.2" cy="12" r="4.2" fill="currentColor" fillOpacity="0.16" />
    <circle cx="7.8" cy="12" r="1.2" fill="currentColor" stroke="none" />
    <path d="M12.4 12h8.2M17.5 12v3M20.2 12v2.1" />
  </Base>
)

export const KeyRound: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="7.8" cy="16.2" r="4.2" fill="currentColor" fillOpacity="0.16" />
    <path d="m10.8 13.2 8.4-8.4M16.5 7.5l2.5 2.5M14.2 9.8l2 2" />
    <circle cx="7.5" cy="16.5" r="1.2" fill="currentColor" stroke="none" />
  </Base>
)

export const Eye: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M2.8 12S6.4 6 12 6s9.2 6 9.2 6-3.6 6-9.2 6-9.2-6-9.2-6Z"
      fill="currentColor"
      fillOpacity="0.12"
    />
    <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity="0.24" />
    <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
  </Base>
)

export const EyeOff: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M4.2 9.4A12 12 0 0 0 2.8 12s3.6 6 9.2 6a9.6 9.6 0 0 0 4.5-1.1M9.2 6.4A9 9 0 0 1 12 6c5.6 0 9.2 6 9.2 6a12.3 12.3 0 0 1-2.4 2.9"
      fill="currentColor"
      fillOpacity="0.08"
    />
    <path d="M10.2 10.2a2.6 2.6 0 0 0 3.6 3.6" />
    <path d="M4 4l16 16" strokeWidth={2} />
  </Base>
)

export const Mail: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <rect x="3.2" y="5.5" width="17.6" height="13" rx="2.8" fill="currentColor" fillOpacity="0.13" />
    <path d="m4.2 7.2 7.1 5.3a1.2 1.2 0 0 0 1.4 0l7.1-5.3" />
    <circle cx="17.8" cy="15.2" r="1.1" fill="currentColor" stroke="none" opacity="0.5" />
  </Base>
)

export const Phone: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M6.8 3.8h2.6l1.3 4.1-2 1.5a13.2 13.2 0 0 0 5.9 5.9l1.5-2 4.1 1.3v2.6a2.3 2.3 0 0 1-2.5 2.3C10.5 19 5 13.5 4.5 6.3a2.3 2.3 0 0 1 2.3-2.5Z"
      fill="currentColor"
      fillOpacity="0.15"
    />
    <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" stroke="none" opacity="0.55" />
  </Base>
)

export const LogIn: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path d="M13 4.2h4.2a2.6 2.6 0 0 1 2.6 2.6v10.4a2.6 2.6 0 0 1-2.6 2.6H13" />
    <rect x="13" y="5.4" width="5.4" height="13.2" rx="1.6" fill="currentColor" fillOpacity="0.13" stroke="none" />
    <path d="M4.2 12h10.2M10.8 8.2 14.6 12l-3.8 3.8" strokeWidth={2} />
  </Base>
)

export const LogOut: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path d="M11 4.2H6.8a2.6 2.6 0 0 0-2.6 2.6v10.4a2.6 2.6 0 0 0 2.6 2.6H11" />
    <rect x="5.6" y="5.4" width="5.4" height="13.2" rx="1.6" fill="currentColor" fillOpacity="0.13" stroke="none" />
    <path d="M9.6 12h10.2M16.2 8.2 20 12l-3.8 3.8" strokeWidth={2} />
  </Base>
)

export const MessageSquareQuote: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M4.2 6.2A2.6 2.6 0 0 1 6.8 3.6h10.4a2.6 2.6 0 0 1 2.6 2.6v8.2a2.6 2.6 0 0 1-2.6 2.6H10l-4.6 3.4V17a2.6 2.6 0 0 1-1.2-2.2V6.2Z"
      fill="currentColor"
      fillOpacity="0.13"
    />
    <path d="M9.2 9.4h2v2.1l-.8 1.2M14 9.4h2v2.1l-.8 1.2" strokeWidth={1.7} />
  </Base>
)

export const Bell: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M12 3.4v1.1M7 10.6a5 5 0 0 1 10 0c0 3.4 1.1 5 2 5.9H5c.9-.9 2-2.5 2-5.9Z"
      fill="currentColor"
      fillOpacity="0.16"
    />
    <path d="M9.8 18.8a2.3 2.3 0 0 0 4.4 0" />
    <circle cx="17.2" cy="5.8" r="1.4" fill="currentColor" stroke="none" />
  </Base>
)

export const BellRing: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M7.4 11.1a4.6 4.6 0 0 1 9.2 0c0 3 1 4.4 1.8 5.2H5.6c.8-.8 1.8-2.2 1.8-5.2Z"
      fill="currentColor"
      fillOpacity="0.18"
    />
    <path d="M10 18.8a2.1 2.1 0 0 0 4 0" />
    <path d="M4.2 8.2a8.2 8.2 0 0 1 2.1-3.3M19.8 8.2a8.2 8.2 0 0 0-2.1-3.3" />
    <circle cx="12" cy="4.2" r="1" fill="currentColor" stroke="none" />
  </Base>
)

export const Volume2: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M4.5 9.2h3.4l4.8-3.9v13.4L7.9 14.8H4.5a1.2 1.2 0 0 1-1.2-1.2v-3.2a1.2 1.2 0 0 1 1.2-1.2Z"
      fill="currentColor"
      fillOpacity="0.17"
    />
    <path d="M16 9.3a4 4 0 0 1 0 5.4" />
    <path d="M18.6 6.8a7.4 7.4 0 0 1 0 10.4" />
  </Base>
)

export const VolumeX: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M4.5 9.2h3.4l4.8-3.9v13.4L7.9 14.8H4.5a1.2 1.2 0 0 1-1.2-1.2v-3.2a1.2 1.2 0 0 1 1.2-1.2Z"
      fill="currentColor"
      fillOpacity="0.13"
    />
    <path d="m16.2 9.6 4.6 4.8M20.8 9.6l-4.6 4.8" strokeWidth={1.9} />
  </Base>
)

// =============================================================================
// Hospitality, Dining, Store & Catalog
// =============================================================================

export const Store: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M3.8 9.4 5.6 4.4h12.8l1.8 5"
      fill="currentColor"
      fillOpacity="0.2"
    />
    <path d="M3.8 9.4a2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.6 0 2.7 2.7 0 0 0 5.4 0" />
    <path d="M5.4 11.4v8.2h13.2v-8.2" fill="currentColor" fillOpacity="0.08" />
    <rect x="9.8" y="14.2" width="4.4" height="5.4" rx="1" fill="currentColor" fillOpacity="0.22" />
  </Base>
)

export const Building: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <rect x="5" y="3.5" width="14" height="17" rx="2.2" fill="currentColor" fillOpacity="0.13" />
    <path d="M9 7.8h1.5M13.5 7.8H15M9 11.4h1.5M13.5 11.4H15" strokeWidth={2} />
    <path d="M10.2 20.5v-4.2h3.6v4.2" fill="currentColor" fillOpacity="0.22" />
  </Base>
)

export const Building2: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <rect x="4" y="4.2" width="10.2" height="16.2" rx="1.8" fill="currentColor" fillOpacity="0.15" />
    <path d="M14.2 9.2h4.2a1.6 1.6 0 0 1 1.6 1.6v9.6h-5.8" fill="currentColor" fillOpacity="0.08" />
    <path d="M7.4 8.2h3.4M7.4 11.6h3.4M7.4 15h3.4M16.8 13h.8M16.8 16.2h.8" />
  </Base>
)

export const Home: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M4.2 10.8 12 4l7.8 6.8v7.6a2.2 2.2 0 0 1-2.2 2.2H6.4a2.2 2.2 0 0 1-2.2-2.2v-7.6Z"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <path d="M9.6 20.6v-5.8a1.4 1.4 0 0 1 1.4-1.4h2a1.4 1.4 0 0 1 1.4 1.4v5.8" fill="currentColor" fillOpacity="0.24" />
  </Base>
)

export const Utensils: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path d="M6.4 3.8v6.1a2.4 2.4 0 0 0 2.4 2.4h.2a2.4 2.4 0 0 0 2.4-2.4V3.8" />
    <path d="M8.9 3.8v16.4" />
    <path
      d="M16.8 3.8v16.4M16.8 3.8c2.2 1.2 3 3.7 3 6.2a2.2 2.2 0 0 1-2.2 2.2h-.8"
      fill="currentColor"
      fillOpacity="0.18"
    />
  </Base>
)

export const UtensilsCrossed: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path d="m16.2 3.8-4.4 4.4M19.8 7.4l-4.4 4.4M18 5.6l-13.2 13.2" />
    <path d="M5.2 4.6a4.4 4.4 0 0 0 0 6.2l9.8 9.8M11.6 11l-6.4-6.4" fill="currentColor" fillOpacity="0.14" />
  </Base>
)

export const Coffee: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M4.2 9.4h11.6v5.2a4.6 4.6 0 0 1-4.6 4.6H8.8a4.6 4.6 0 0 1-4.6-4.6V9.4Z"
      fill="currentColor"
      fillOpacity="0.16"
    />
    <path d="M15.8 10.6h2a2.4 2.4 0 0 1 0 4.8h-2" />
    <path d="M7.6 4.2c-.5 1 .5 1.8 0 2.8M11.2 3.8c-.5 1 .5 1.8 0 2.8" />
    <path d="M3.5 20.6h13" strokeOpacity="0.55" />
  </Base>
)

export const ChefHat: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M6.4 13.8a3.8 3.8 0 0 1-.8-7.4 4.6 4.6 0 0 1 8.8-1.4 4.2 4.2 0 0 1 4.2 7.2c-.3.7-.7 1.2-1 1.6"
      fill="currentColor"
      fillOpacity="0.16"
    />
    <rect x="6.4" y="13.8" width="11.2" height="6" rx="1.6" fill="currentColor" fillOpacity="0.12" />
    <path d="M9.6 16.8h4.8" strokeOpacity="0.65" />
  </Base>
)

export const CookingPot: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path d="M3.2 10.6h17.6" strokeWidth={2} />
    <path
      d="M5.2 10.6h13.6v6a3.4 3.4 0 0 1-3.4 3.4H8.6a3.4 3.4 0 0 1-3.4-3.4v-6Z"
      fill="currentColor"
      fillOpacity="0.15"
    />
    <path d="M8.5 7.4c-.3-.8.3-1.6 0-2.4M12 6.8c-.3-.8.3-1.6 0-2.4M15.5 7.4c-.3-.8.3-1.6 0-2.4" />
  </Base>
)

export const ShoppingBag: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M5.2 8.2h13.6l1 10.2a2.4 2.4 0 0 1-2.4 2.6H6.6a2.4 2.4 0 0 1-2.4-2.6l1-10.2Z"
      fill="currentColor"
      fillOpacity="0.15"
    />
    <path d="M8.8 10.4V6.8a3.2 3.2 0 0 1 6.4 0v3.6" />
    <circle cx="12" cy="14.6" r="1.2" fill="currentColor" stroke="none" opacity="0.55" />
  </Base>
)

export const QrCode: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <rect x="3.5" y="3.5" width="6.8" height="6.8" rx="1.6" fill="currentColor" fillOpacity="0.16" />
    <rect x="13.7" y="3.5" width="6.8" height="6.8" rx="1.6" fill="currentColor" fillOpacity="0.16" />
    <rect x="3.5" y="13.7" width="6.8" height="6.8" rx="1.6" fill="currentColor" fillOpacity="0.16" />
    <rect x="6" y="6" width="1.8" height="1.8" rx="0.4" fill="currentColor" stroke="none" />
    <rect x="16.2" y="6" width="1.8" height="1.8" rx="0.4" fill="currentColor" stroke="none" />
    <rect x="6" y="16.2" width="1.8" height="1.8" rx="0.4" fill="currentColor" stroke="none" />
    <path d="M14.2 14.2h2.2v2.2h-2.2zM18.2 14.2h2v2M14.2 18.8h2.2M18.2 18.2h2.1v2.1" />
  </Base>
)

export const CreditCard: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <rect x="2.8" y="5.2" width="18.4" height="13.6" rx="2.8" fill="currentColor" fillOpacity="0.14" />
    <path d="M2.8 9.8h18.4" strokeWidth={2} />
    <rect x="6.4" y="13.2" width="4.4" height="2.6" rx="0.8" fill="currentColor" fillOpacity="0.3" stroke="none" />
    <circle cx="17.2" cy="14.5" r="1.2" fill="currentColor" stroke="none" />
  </Base>
)

export const DollarSign: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.12" />
    <path d="M12 5.4v13.2" />
    <path d="M15.2 8.8c0-1.4-1.4-2.3-3.2-2.3s-3.2.9-3.2 2.3 1.2 2.1 3.2 2.5 3.2 1.1 3.2 2.6-1.4 2.4-3.2 2.4-3.2-1-3.2-2.4" />
  </Base>
)

// =============================================================================
// Analytics, Files, Devices & Structure
// =============================================================================

export const BarChart3: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path d="M4 19.6h16" />
    <rect x="5.4" y="12.2" width="3.2" height="7.4" rx="1.2" fill="currentColor" fillOpacity="0.18" />
    <rect x="10.4" y="6.8" width="3.2" height="12.8" rx="1.2" fill="currentColor" fillOpacity="0.28" />
    <rect x="15.4" y="9.8" width="3.2" height="9.8" rx="1.2" fill="currentColor" fillOpacity="0.14" />
  </Base>
)

export const TrendingUp: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path d="M3.8 17.2 9.4 11.6l3.6 3.6 6.8-7.4" strokeWidth={2.05} />
    <path d="M3.8 17.2 9.4 11.6l3.6 3.6 6.8-7.4V19H3.8v-1.8Z" fill="currentColor" fillOpacity="0.12" stroke="none" />
    <path d="M14.8 7.8h5v5" strokeWidth={2.05} />
  </Base>
)

export const Activity: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.09" stroke="none" />
    <path d="M3.5 12h3.4l2.3-5.8 4.2 11.6 2.6-5.8h4.5" strokeWidth={2} />
    <circle cx="19.6" cy="12" r="1.25" fill="currentColor" stroke="none" />
  </Base>
)

export const Layers: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path d="M12 3.8 3.6 8.2 12 12.6l8.4-4.4L12 3.8Z" fill="currentColor" fillOpacity="0.2" />
    <path d="m3.6 12.2 8.4 4.4 8.4-4.4" />
    <path d="m3.6 16 8.4 4.2 8.4-4.2" strokeOpacity="0.7" />
  </Base>
)

export const LayoutGrid: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <rect x="3.8" y="3.8" width="7" height="7" rx="2" fill="currentColor" fillOpacity="0.2" />
    <rect x="13.2" y="3.8" width="7" height="7" rx="2" fill="currentColor" fillOpacity="0.1" />
    <rect x="3.8" y="13.2" width="7" height="7" rx="2" fill="currentColor" fillOpacity="0.1" />
    <rect x="13.2" y="13.2" width="7" height="7" rx="2" fill="currentColor" fillOpacity="0.2" />
  </Base>
)

export const Boxes: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path d="M12 3.5 7.4 6v4.6L12 13.1l4.6-2.5V6L12 3.5Z" fill="currentColor" fillOpacity="0.2" />
    <path d="M7.4 6 12 8.5 16.6 6M12 8.5v4.6" />
    <path d="M7.4 13.4 3.4 15.6v3.8l4 2.1 4-2.1v-3.8l-4-2.2Z" fill="currentColor" fillOpacity="0.1" />
    <path d="m16.6 13.4-4 2.2v3.8l4 2.1 4-2.1v-3.8l-4-2.2Z" fill="currentColor" fillOpacity="0.1" />
  </Base>
)

export const FileText: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M6.2 3.5h7.6l4 4v12a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-2v-14a2 2 0 0 1 2-2Z"
      fill="currentColor"
      fillOpacity="0.13"
    />
    <path d="M13.8 3.5v4h4M8.2 12h7.6M8.2 15.8h5.2" />
  </Base>
)

export const Calendar: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <rect x="3.5" y="5.4" width="17" height="15" rx="2.6" fill="currentColor" fillOpacity="0.12" />
    <path d="M3.5 10h17M8.2 3.4v4M15.8 3.4v4" />
    <circle cx="8.8" cy="14.6" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="13.2" cy="14.6" r="1.2" fill="currentColor" stroke="none" opacity="0.45" />
  </Base>
)

export const Clock: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.12" />
    <path d="M12 7.2V12l3.4 2.1" strokeWidth={2} />
    <circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none" />
  </Base>
)

export const Camera: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M3.5 8.6a2.2 2.2 0 0 1 2.2-2.2h2.1l1.4-2h5.6l1.4 2h2.1a2.2 2.2 0 0 1 2.2 2.2v8.8a2.2 2.2 0 0 1-2.2 2.2H5.7a2.2 2.2 0 0 1-2.2-2.2V8.6Z"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <circle cx="12" cy="12.9" r="3.4" fill="currentColor" fillOpacity="0.2" />
    <circle cx="17.2" cy="9.6" r="0.9" fill="currentColor" stroke="none" />
  </Base>
)

export const Smartphone: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <rect x="6.4" y="2.8" width="11.2" height="18.4" rx="2.8" fill="currentColor" fillOpacity="0.14" />
    <path d="M10.4 5.8h3.2" strokeOpacity="0.6" />
    <circle cx="12" cy="18" r="1.1" fill="currentColor" stroke="none" />
  </Base>
)

export const Monitor: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <rect x="3" y="4.2" width="18" height="12.2" rx="2.4" fill="currentColor" fillOpacity="0.14" />
    <path d="M8.8 20.2h6.4M12 16.4v3.8" />
    <circle cx="12" cy="10.3" r="1.6" fill="currentColor" fillOpacity="0.35" stroke="none" />
  </Base>
)

export const Globe: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.12" />
    <ellipse cx="12" cy="12" rx="3.8" ry="9" />
    <path d="M3.4 9.5h17.2M3.4 14.5h17.2" />
  </Base>
)

export const Sun: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="4.4" fill="currentColor" fillOpacity="0.22" />
    <path d="M12 2.8v2.2M12 19v2.2M2.8 12H5M19 12h2.2M5.5 5.5l1.6 1.6M16.9 16.9l1.6 1.6M18.5 5.5l-1.6 1.6M7.1 16.9l-1.6 1.6" />
  </Base>
)

export const Moon: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <path
      d="M19.8 14.2A8.1 8.1 0 0 1 9.8 4.2a8.2 8.2 0 1 0 10 10Z"
      fill="currentColor"
      fillOpacity="0.2"
    />
    <circle cx="16.8" cy="6.6" r="1" fill="currentColor" stroke="none" />
  </Base>
)

// =============================================================================
// People & Staff
// =============================================================================

export const User: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="12" cy="8.2" r="3.8" fill="currentColor" fillOpacity="0.18" />
    <path
      d="M5 19.6a7 7 0 0 1 14 0"
      fill="currentColor"
      fillOpacity="0.12"
    />
  </Base>
)

export const UserCheck: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="9.6" cy="8.2" r="3.6" fill="currentColor" fillOpacity="0.18" />
    <path d="M3.6 19.6a6 6 0 0 1 12 0" fill="currentColor" fillOpacity="0.12" />
    <path d="m15.6 11.8 1.9 1.9 3.6-3.8" strokeWidth={2.05} />
  </Base>
)

export const Users: FC<BrandIconProps> = (props) => (
  <Base {...props}>
    <circle cx="9.2" cy="8.4" r="3.4" fill="currentColor" fillOpacity="0.18" />
    <path d="M3.4 19.6a5.8 5.8 0 0 1 11.6 0" fill="currentColor" fillOpacity="0.12" />
    <circle cx="16.4" cy="9.2" r="2.6" fill="currentColor" fillOpacity="0.1" />
    <path d="M16.2 14.3a4.4 4.4 0 0 1 4.4 4.4" strokeOpacity="0.75" />
  </Base>
)
