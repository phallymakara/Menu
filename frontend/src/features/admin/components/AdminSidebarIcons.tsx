import type { FC } from 'react'

export type SidebarIconProps = {
  className?: string
}

export const SidebarDashboardIcon: FC<SidebarIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="3.5" y="3.5" width="7.5" height="8.5" rx="2" fill="#10B981" fillOpacity="0.2" stroke="#059669" strokeWidth="1.8" />
    <rect x="13" y="3.5" width="7.5" height="5.5" rx="1.8" stroke="currentColor" strokeWidth="1.8" />
    <rect x="3.5" y="14" width="7.5" height="6.5" rx="1.8" stroke="currentColor" strokeWidth="1.8" />
    <rect x="13" y="11" width="7.5" height="9.5" rx="2" fill="#10B981" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
  </svg>
)

export const SidebarPosIcon: FC<SidebarIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="3.5" y="4" width="17" height="12" rx="2.2" fill="#10B981" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
    <path d="M7.5 8.5h4.5M7.5 11.5h3" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="16.2" cy="10" r="1.4" fill="#059669" />
    <path d="M5.5 19.5h13l1-3.5h-15l1 3.5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
)

export const SidebarKdsIcon: FC<SidebarIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M4.5 15.5a7.5 7.5 0 0 1 15 0" fill="#10B981" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.8" />
    <path d="M3 15.5h18" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    <circle cx="12" cy="6.5" r="1.5" fill="#059669" />
    <path d="M8.5 19h7" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

export const SidebarMenuIcon: FC<SidebarIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M4.5 5.5A2 2 0 0 1 6.5 3.5H12v16H6.5a2 2 0 0 0-2 2v-16z" fill="#10B981" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M19.5 5.5a2 2 0 0 0-2-2H12v16h5.5a2 2 0 0 1 2 2v-16z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M7.5 8h2M7.5 11.5h2M14.5 8h2M14.5 11.5h2" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

export const SidebarTablesIcon: FC<SidebarIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.3" fill="#10B981" fillOpacity="0.18" stroke="#059669" strokeWidth="1.8" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.3" stroke="currentColor" strokeWidth="1.8" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.3" stroke="currentColor" strokeWidth="1.8" />
    <path d="M14 14h2.5v2.5H14zM18 14h2v2M14 18.5h2M17.5 17.5H20V20h-2.5z" stroke="#059669" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const SidebarStaffIcon: FC<SidebarIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="9.5" cy="8" r="3.2" fill="#10B981" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.8" />
    <path d="M3.5 19.5a6 6 0 0 1 12 0" fill="#10B981" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="17" cy="9" r="2.2" stroke="#059669" strokeWidth="1.7" />
    <path d="M16.5 14.5a4.5 4.5 0 0 1 4 4.5" stroke="#059669" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
)

export const SidebarSettingsIcon: FC<SidebarIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M4 7h10M18 7h2M4 12h4M12 12h8M4 17h11M19 17h1" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    <circle cx="16" cy="7" r="2.2" fill="#10B981" fillOpacity="0.22" stroke="#059669" strokeWidth="1.8" />
    <circle cx="10" cy="12" r="2.2" fill="#10B981" fillOpacity="0.22" stroke="#059669" strokeWidth="1.8" />
    <circle cx="17" cy="17" r="2.2" fill="#10B981" fillOpacity="0.22" stroke="#059669" strokeWidth="1.8" />
  </svg>
)

export const SidebarAuditLogsIcon: FC<SidebarIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M6 3.5h8.5L19 8v12.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-16a1 1 0 0 1 1-1z" fill="#10B981" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M14.5 3.5V8H19" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M8.5 12h7M8.5 15.5h5" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)
