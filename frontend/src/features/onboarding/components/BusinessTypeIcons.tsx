import type { FC } from 'react'

export type BusinessIconProps = {
  className?: string
}

export const RestaurantBizIcon: FC<BusinessIconProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <path d="M15 9c0-1.3.8-2.2.8-3.5M20 8c0-1.3.8-2.2.8-3.5M25 9c0-1.3.8-2.2.8-3.5" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
    <path d="M8 26a12 12 0 0 1 24 0" fill="#10B981" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.2" />
    <path d="M5.5 26h29" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="20" cy="14" r="2.2" fill="#059669" />
    <path d="M11 31.5h18" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
)

export const CafeBizIcon: FC<BusinessIconProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <path d="M15 11c0-1.4 1-2.4 1-4M21 10c0-1.4 1-2.4 1-4" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
    <path d="M8 16h18v8a8 8 0 0 1-8 8h-2a8 8 0 0 1-8-8v-8z" fill="#10B981" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M26 18h3a3.5 3.5 0 0 1 0 7h-3" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M7 34.5h22" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
)

export const BakeryBizIcon: FC<BusinessIconProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <path
      d="M7 24c-1.5-3.5 1-8 5-9.5 2.2-.8 4.8-.8 8-.8s5.8 0 8 .8c4 1.5 6.5 6 5 9.5-1.2 2.8-4.2 3.5-6.5 2.5-1.6-.7-2.5-2.2-6.5-2.2s-4.9 1.5-6.5 2.2C11.2 27.5 8.2 26.8 7 24z"
      fill="#10B981"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M15.5 14l-1.5 11.5M24.5 14l1.5 11.5M20 13.7V24" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
    <path d="M11 32h18" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

export const DrinkShopBizIcon: FC<BusinessIconProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <path d="M21.5 5l-2 9" stroke="#059669" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M10 14h20" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M12.5 14l2 19a2 2 0 0 0 2 1.8h7a2 2 0 0 0 2-1.8l2-19" fill="#10B981" fillOpacity="0.14" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M13.5 21.5h13" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="17" cy="29.5" r="1.6" fill="#059669" />
    <circle cx="21" cy="30.5" r="1.6" fill="#059669" />
    <circle cx="23.5" cy="27.5" r="1.5" fill="#059669" />
  </svg>
)

export const FoodStallBizIcon: FC<BusinessIconProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <path d="M6 15l2.5-7h23L34 15" fill="#10B981" fillOpacity="0.16" stroke="#059669" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M6 15a3.5 3.5 0 0 0 7 0 3.5 3.5 0 0 0 7 0 3.5 3.5 0 0 0 7 0 3.5 3.5 0 0 0 7 0" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
    <path d="M8.5 18.5V33h23V18.5" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M8.5 25.5h23" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
    <path d="M6 33h28" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
)

export const BranchStoreIcon: FC<BusinessIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M4 10V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-9" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3 10l1.5-5.2A1.2 1.2 0 0 1 5.65 4h12.7a1.2 1.2 0 0 1 1.15.8L21 10a2.5 2.5 0 0 1-4.5 1.5 2.5 2.5 0 0 1-4.5 0 2.5 2.5 0 0 1-4.5 0A2.5 2.5 0 0 1 3 10z" fill="#10B981" fillOpacity="0.18" stroke="#059669" strokeWidth="1.9" strokeLinejoin="round" />
    <path d="M9.5 20.5V15a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v5.5" stroke="#059669" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
)

export const BranchPhoneIcon: FC<BusinessIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M6.5 4.5h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a1.8 1.8 0 0 1-1.9 1.8C10.8 19.3 4.7 13.2 4.7 6.4A1.8 1.8 0 0 1 6.5 4.5z" fill="#10B981" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
    <path d="M14.5 4.5a5 5 0 0 1 5 5M14.5 7.8a2 2 0 0 1 2 2" stroke="#059669" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
)

export const BranchLocationIcon: FC<BusinessIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M12 20.5s6.5-5.4 6.5-10.5a6.5 6.5 0 1 0-13 0c0 5.1 6.5 10.5 6.5 10.5z" fill="#10B981" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
    <circle cx="12" cy="10" r="2.4" fill="#059669" />
  </svg>
)

export const AllBranchesIcon: FC<BusinessIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="8.5" y="3.5" width="7" height="5" rx="1.2" fill="#10B981" fillOpacity="0.18" stroke="#059669" strokeWidth="1.8" />
    <rect x="3" y="15.5" width="6.5" height="5" rx="1.2" fill="#10B981" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
    <rect x="14.5" y="15.5" width="6.5" height="5" rx="1.2" fill="#10B981" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 8.5v3.5M6.25 15.5v-2.2a1.3 1.3 0 0 1 1.3-1.3h8.9a1.3 1.3 0 0 1 1.3 1.3v2.2" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)
