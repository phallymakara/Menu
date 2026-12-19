import type { FC } from 'react'
import type { ServiceRequestType } from '../types/serviceHub.types'

export interface ServiceIconProps {
  className?: string
}

/** Unique emerald-branded waiter service tray/cloche icon for the Waiter Service Hub header. */
export const ServiceHubBrandIcon: FC<ServiceIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    {/* Cloche Dome */}
    <path
      d="M4.5 15.5a7.5 7.5 0 0115 0"
      className="fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Top Knob */}
    <circle
      cx="12"
      cy="6.2"
      r="1.35"
      className="fill-emerald-500/20 stroke-emerald-700 dark:stroke-emerald-300"
      strokeWidth="1.5"
    />
    {/* Tray Base */}
    <path
      d="M3 16.5h18"
      className="stroke-emerald-700 dark:stroke-emerald-300"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path
      d="M5.5 19h13"
      className="stroke-emerald-500/80 dark:stroke-emerald-400/80"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    {/* Subtle Alert Accent */}
    <circle cx="19" cy="7.5" r="2" className="fill-amber-500" />
  </svg>
)

/** Unique emerald-branded concierge bell icon for the Request Assistance modal header. */
export const RequestAssistanceBrandIcon: FC<ServiceIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    {/* Bell Dome */}
    <path
      d="M12 5a6 6 0 00-6 6v3.5l-1.5 2h15L18 14.5V11a6 6 0 00-6-6z"
      className="fill-emerald-500/20 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    {/* Top Bell Button */}
    <path
      d="M12 3v2M10 3h4"
      className="stroke-emerald-700 dark:stroke-emerald-300"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    {/* Base Plate */}
    <path
      d="M3.5 19h17"
      className="stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    {/* Sound Arcs */}
    <path
      d="M4.2 7.5c-.8 1.1-1.2 2.3-1.1 3.6M19.8 7.5c.8 1.1 1.2 2.3 1.1 3.6"
      className="stroke-emerald-500"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    {/* Brand Accent Dot */}
    <circle
      cx="17.8"
      cy="6"
      r="2"
      className="fill-emerald-500 stroke-white dark:stroke-zinc-900"
      strokeWidth="1.2"
    />
  </svg>
)

/** Custom emerald-branded service bell icon for calling staff. */
const CallStaffBrandIcon: FC<ServiceIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 4.5a5.5 5.5 0 00-5.5 5.5v3.5L5 16h14l-1.5-2.5V10A5.5 5.5 0 0012 4.5z"
      className="fill-emerald-500/20 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path
      d="M9.8 18.2a2.4 2.4 0 004.4 0"
      className="stroke-emerald-700 dark:stroke-emerald-300"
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

/** Custom branded water droplet & glass icon for water refill. */
const WaterRefillBrandIcon: FC<ServiceIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 3.5c-3.5 4.3-6 7.7-6 10.7a6 6 0 0012 0c0-3-2.5-6.4-6-10.7z"
      className="fill-emerald-500/20 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path
      d="M9.5 14.5a2.8 2.8 0 002.5 2.5"
      className="stroke-emerald-500 dark:stroke-emerald-300"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
  </svg>
)

/** Custom branded sparkle & sweep icon for table cleaning. */
const TableCleaningBrandIcon: FC<ServiceIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 3.5l1.6 4.1 4.1 1.6-4.1 1.6L12 15l-1.6-4.2-4.1-1.6 4.1-1.6L12 3.5z"
      className="fill-emerald-500/20 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <path
      d="M18.2 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z"
      className="fill-emerald-500/30 stroke-emerald-500"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path
      d="M5 18.5h7.5"
      className="stroke-emerald-700 dark:stroke-emerald-300"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
)

/** Custom branded receipt icon for requesting the bill. */
const RequestBillBrandIcon: FC<ServiceIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4v-17z"
      className="fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path
      d="M9 8.5h6"
      className="stroke-emerald-700 dark:stroke-emerald-300"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path
      d="M9 12h6M9 15.5h3.5"
      className="stroke-emerald-600/80 dark:stroke-emerald-400/80"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
)

/** Custom branded message/note bubble icon for custom requests. */
const CustomNoteBrandIcon: FC<ServiceIconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M5 5.5h14a2 2 0 012 2v8a2 2 0 01-2 2H9.5L5 21v-3.5H5a2 2 0 01-2-2v-8a2 2 0 012-2z"
      className="fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path
      d="M8 10h8M8 13.5h5"
      className="stroke-emerald-700 dark:stroke-emerald-300"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
  </svg>
)

export const ServiceCheckBrandIcon: FC<ServiceIconProps> = ({ className = 'w-3 h-3' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M5.5 12.5l4.2 4.2L18.5 7.5"
      className="stroke-current"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export const ServiceSendBrandIcon: FC<ServiceIconProps> = ({ className = 'w-4 h-4' }) => (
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

/** Icon shown for each request type in the guest picker and the staff queue. */
export const SERVICE_REQUEST_TYPE_ICONS: Record<ServiceRequestType, FC<ServiceIconProps>> = {
  call_staff: CallStaffBrandIcon,
  water: WaterRefillBrandIcon,
  cleaning: TableCleaningBrandIcon,
  bill: RequestBillBrandIcon,
  custom: CustomNoteBrandIcon,
}
