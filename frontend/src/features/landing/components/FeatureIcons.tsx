import type { FC } from 'react'

export type FeatureIconProps = {
  className?: string
}

export const QrMenuIcon: FC<FeatureIconProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <path d="M6 12V8.5A2.5 2.5 0 0 1 8.5 6H12M28 6h3.5A2.5 2.5 0 0 1 34 8.5V12M34 28v3.5A2.5 2.5 0 0 1 31.5 34H28M12 34H8.5A2.5 2.5 0 0 1 6 31.5V28" stroke="#059669" strokeWidth="2.4" strokeLinecap="round" />
    <rect x="11" y="11" width="7" height="7" rx="1.5" stroke="#18181B" strokeWidth="2" />
    <rect x="22" y="11" width="7" height="7" rx="1.5" stroke="#18181B" strokeWidth="2" />
    <rect x="11" y="22" width="7" height="7" rx="1.5" stroke="#18181B" strokeWidth="2" />
    <rect x="13.5" y="13.5" width="2" height="2" fill="#059669" />
    <rect x="24.5" y="13.5" width="2" height="2" fill="#059669" />
    <rect x="13.5" y="24.5" width="2" height="2" fill="#059669" />
    <path d="M22 22h3v3h-3zM27 22h2v2h-2zM25 26h4v3h-4zM22 27h2v2h-2z" fill="#059669" />
  </svg>
)

export const PosOrderingIcon: FC<FeatureIconProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <rect x="5" y="7" width="30" height="20" rx="3" stroke="#18181B" strokeWidth="2.2" />
    <path d="M14 33h12M20 27v6" stroke="#18181B" strokeWidth="2.2" strokeLinecap="round" />
    <rect x="9" y="11" width="12" height="12" rx="1.5" fill="#10B981" fillOpacity="0.18" stroke="#059669" strokeWidth="1.8" />
    <path d="M12 15h6M12 18.5h4" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M24.5 12.5h6M24.5 16.5h6M24.5 20.5h4" stroke="#18181B" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

export const KdsDisplayIcon: FC<FeatureIconProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <path d="M14 10c0-1.5 1-2.5 1-4M20 9c0-1.5 1-2.5 1-4M26 10c0-1.5 1-2.5 1-4" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
    <path d="M7 27a13 13 0 0 1 26 0" fill="#10B981" fillOpacity="0.14" stroke="#18181B" strokeWidth="2.2" />
    <path d="M5 27h30" stroke="#18181B" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="20" cy="14" r="2.2" fill="#059669" />
    <path d="M12 32h16" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
)

export const BranchAdminIcon: FC<FeatureIconProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <path d="M6 15l2.5-7h23L34 15" stroke="#059669" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M6 15a3.5 3.5 0 0 0 7 0 3.5 3.5 0 0 0 7 0 3.5 3.5 0 0 0 7 0 3.5 3.5 0 0 0 7 0" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
    <path d="M8 18.5V33h24V18.5" stroke="#18181B" strokeWidth="2.2" strokeLinejoin="round" />
    <rect x="16" y="23" width="8" height="10" rx="1" fill="#10B981" fillOpacity="0.18" stroke="#059669" strokeWidth="1.8" />
  </svg>
)

export const KhqrPaymentIcon: FC<FeatureIconProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <rect x="5" y="10" width="26" height="19" rx="3" stroke="#18181B" strokeWidth="2.2" />
    <path d="M5 16h26" stroke="#18181B" strokeWidth="2" />
    <path d="M10 23h7" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="30" cy="26" r="6" fill="#FFFFFF" stroke="#059669" strokeWidth="2.2" />
    <path d="M27.8 26l1.5 1.5 3-3" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const HqFranchiseIcon: FC<FeatureIconProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <rect x="14" y="6" width="12" height="10" rx="2" fill="#10B981" fillOpacity="0.16" stroke="#059669" strokeWidth="2.1" />
    <rect x="5" y="24" width="10" height="9" rx="2" stroke="#18181B" strokeWidth="2" />
    <rect x="25" y="24" width="10" height="9" rx="2" stroke="#18181B" strokeWidth="2" />
    <path d="M20 16v4M10 24v-4h20v4" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const InventoryIcon: FC<FeatureIconProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <path d="M20 6L33 13v14L20 34 7 27V13L20 6z" stroke="#18181B" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M7 13l13 7 13-7M20 20v14" stroke="#059669" strokeWidth="2" strokeLinejoin="round" />
    <path d="M13.5 9.5l13 7" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

export const CustomerCrmIcon: FC<FeatureIconProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <circle cx="16" cy="14" r="5" stroke="#18181B" strokeWidth="2.2" />
    <path d="M6.5 32c0-4.7 4.2-8.5 9.5-8.5s9.5 3.8 9.5 8.5" stroke="#18181B" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M30 13l1.4 2.8 3.1.4-2.2 2.2.5 3.1L30 20l-2.8 1.5.5-3.1-2.2-2.2 3.1-.4L30 13z" fill="#10B981" fillOpacity="0.2" stroke="#059669" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
)

export const AnalyticsIcon: FC<FeatureIconProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <path d="M7 33h26" stroke="#18181B" strokeWidth="2.2" strokeLinecap="round" />
    <rect x="9" y="21" width="5" height="9" rx="1.2" stroke="#18181B" strokeWidth="2" />
    <rect x="17.5" y="15" width="5" height="15" rx="1.2" fill="#10B981" fillOpacity="0.2" stroke="#059669" strokeWidth="2" />
    <rect x="26" y="9" width="5" height="21" rx="1.2" fill="#059669" fillOpacity="0.25" stroke="#059669" strokeWidth="2" />
  </svg>
)
