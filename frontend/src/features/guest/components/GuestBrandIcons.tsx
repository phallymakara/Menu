import type { FC } from 'react'

export interface BrandIconProps {
  className?: string
}

/** Custom emerald-branded store storefront icon. */
export const GuestStoreBrandIcon: FC<BrandIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 9.5l1.6-4.5h12.8L20 9.5a2.5 2.5 0 01-4.8.9 2.5 2.5 0 01-6.4 0 2.5 2.5 0 01-4.8-.9z"
      className="fill-emerald-500/20 stroke-current"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path
      d="M5.5 11.5v7.2a1.3 1.3 0 001.3 1.3h10.4a1.3 1.3 0 001.3-1.3v-7.2"
      className="stroke-current"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <path
      d="M10 20v-4.5a2 2 0 014 0V20"
      className="fill-emerald-500/25 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
  </svg>
)

/** Custom emerald-accented search icon. */
export const GuestSearchBrandIcon: FC<BrandIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle
      cx="10.8"
      cy="10.8"
      r="6.5"
      className="fill-emerald-500/10 stroke-current"
      strokeWidth="1.85"
    />
    <path
      d="M15.8 15.8L20 20"
      className="stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
  </svg>
)

/** Custom emerald-branded service bell icon for calling staff. */
export const GuestCallStaffBrandIcon: FC<BrandIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 4.5a5.5 5.5 0 00-5.5 5.5v3.6l-1.5 2.2h14l-1.5-2.2V10A5.5 5.5 0 0012 4.5z"
      className="fill-emerald-500/20 stroke-current"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path
      d="M9.8 18.2a2.4 2.4 0 004.4 0"
      className="stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.85"
      strokeLinecap="round"
    />
    <path
      d="M4.2 7.2c-.8 1.2-1.1 2.4-1 3.7M19.8 7.2c.8 1.2 1.1 2.4 1 3.7"
      className="stroke-emerald-500"
      strokeWidth="1.65"
      strokeLinecap="round"
    />
  </svg>
)

/** Custom emerald-branded order receipt / orders tracker icon. */
export const GuestOrdersReceiptBrandIcon: FC<BrandIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4v-17z"
      className="fill-emerald-500/15 stroke-current"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path
      d="M9 8.5h6"
      className="stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path
      d="M9 12.2h6M9 15.6h3.8"
      className="stroke-current opacity-80"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
)

/** Custom branded dining-basket cart icon for the floating order bar. */
export const GuestCartBrandIcon: FC<BrandIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    {/* Cloche / Basket Body */}
    <path
      d="M4 9.5h16l-1.5 7.2a2 2 0 01-2 1.6H7.5a2 2 0 01-2-1.6L4 9.5z"
      className="fill-white/20 stroke-current"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    {/* Dual Handles */}
    <path
      d="M8.5 9.5L10.5 5M15.5 9.5L13.5 5"
      className="stroke-current"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    {/* Inner Order Lines */}
    <path
      d="M9.5 13v2.4M12 12.5v3.2M14.5 13v2.4"
      className="stroke-emerald-200"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
)

/** Unique branded Add-to-Cart icon (dining bag + plus badge) for menu item cards. */
export const GuestAddToCartBrandIcon: FC<BrandIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    {/* Order Bag / Bowl Silhouette */}
    <path
      d="M6.2 8.8h11.6l-.9 8.9a2 2 0 01-2 1.8H9.1a2 2 0 01-2-1.8l-.9-8.9z"
      className="fill-white/20 stroke-current"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    {/* Bag Arch Handle */}
    <path
      d="M9.2 8.8V7.2a2.8 2.8 0 015.6 0v1.6"
      className="stroke-current"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    {/* Crisp Plus Accent Inside */}
    <path
      d="M12 11.8v4.4M9.8 14h4.4"
      className="stroke-current"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
)

/** Custom emerald-branded dining cloche & plate icon. */
export const GuestDishBrandIcon: FC<BrandIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4.5 16a7.5 7.5 0 0115 0H4.5z"
      className="fill-emerald-500/18 stroke-current"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <path
      d="M3 18.8h18"
      className="stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <circle
      cx="12"
      cy="6.5"
      r="1.4"
      className="fill-emerald-500 stroke-current"
      strokeWidth="1.3"
    />
  </svg>
)

/** Custom crisp add/plus icon. */
export const GuestAddBrandIcon: FC<BrandIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 5.5v13M5.5 12h13"
      className="stroke-current"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
)

/** Custom crisp minus icon. */
export const GuestMinusBrandIcon: FC<BrandIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M6 12h12"
      className="stroke-current"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
)

/** Custom remove/trash icon for cart items. */
export const GuestRemoveBrandIcon: FC<BrandIconProps> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4.5 7h15M9.5 4.5h5M7 7l1 12.2a1.4 1.4 0 001.4 1.3h5.2a1.4 1.4 0 001.4-1.3L17 7"
      className="fill-current/10 stroke-current"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

/** Custom send-order icon. */
export const GuestSendOrderBrandIcon: FC<BrandIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 11.5L20 4.5 13 20.5l-2.6-6.2L4 11.5z"
      className="fill-current/20 stroke-current"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M20 4.5l-9.6 9.8"
      className="stroke-current"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
)

/** Custom emerald-branded success check badge icon. */
export const GuestSuccessBrandIcon: FC<BrandIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle
      cx="12"
      cy="12"
      r="9"
      className="fill-emerald-500/20 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.8"
    />
    <path
      d="M8.5 12.2l2.4 2.4 4.8-5.1"
      className="stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

/** Custom branded alert/error icon. */
export const GuestAlertBrandIcon: FC<BrandIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle
      cx="12"
      cy="12"
      r="9"
      className="fill-rose-500/15 stroke-rose-600 dark:stroke-rose-400"
      strokeWidth="1.8"
    />
    <path
      d="M12 8v4.8"
      className="stroke-rose-600 dark:stroke-rose-400"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="12" cy="15.8" r="1.1" className="fill-rose-600 dark:fill-rose-400" />
  </svg>
)

/** Custom emerald-accented clock icon for order timeline. */
export const GuestClockBrandIcon: FC<BrandIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle
      cx="12"
      cy="12"
      r="8.5"
      className="fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.8"
    />
    <path
      d="M12 7.5v4.8l3.2 1.8"
      className="stroke-current"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

/** Custom external-link icon for KHQR banking app button. */
export const GuestExternalLinkBrandIcon: FC<BrandIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M14 5h5v5M19 5l-8.5 8.5"
      className="stroke-current"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M11 6H7a2 2 0 00-2 2v9a2 2 0 002 2h9a2 2 0 002-2v-4"
      className="stroke-current opacity-85"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
  </svg>
)
