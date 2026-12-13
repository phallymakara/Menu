import { useState, useEffect, type FC } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useLanguageStore } from '@/stores/useLanguageStore'
import {
  SidebarDashboardIcon,
  SidebarPosIcon,
  SidebarKdsIcon,
  SidebarMenuIcon,
  SidebarTablesIcon,
  SidebarStaffIcon,
  SidebarSettingsIcon,
  SidebarAuditLogsIcon,
} from './AdminSidebarIcons'

export const AdminSidebar: FC<{
  onCloseMobile?: () => void
  isCollapsed?: boolean
}> = ({ onCloseMobile, isCollapsed = false }) => {
  const { language } = useLanguageStore()
  const location = useLocation()

  const [activeBranchId, setActiveBranchId] = useState<string | null>(() =>
    localStorage.getItem('emenu_branch_id')
  )

  useEffect(() => {
    const handleBranchChange = (e: any) => {
      const bId = e?.detail?.branchId ?? localStorage.getItem('emenu_branch_id')
      setActiveBranchId(bId)
    }
    window.addEventListener('emenu:branch-changed', handleBranchChange)
    window.addEventListener('branch-changed', handleBranchChange)
    return () => {
      window.removeEventListener('emenu:branch-changed', handleBranchChange)
      window.removeEventListener('branch-changed', handleBranchChange)
    }
  }, [])

  const isAllBranches = activeBranchId === 'all'

  const navSections = isAllBranches
    ? [
        {
          titleEn: 'MULTI-BRANCH ANALYTICS',
          titleKm: 'ស្ថិតិវិភាគសាខាទាំងអស់',
          items: [
            {
              path: '/admin',
              exact: true,
              icon: SidebarDashboardIcon,
              labelKm: 'ផ្ទាំងសង្ខេប & ការវិភាគ',
              labelEn: 'Dashboard Overview',
              shortKm: 'សង្ខេប',
              shortEn: 'Overview',
            },
          ],
        },
      ]
    : [
        {
          titleEn: 'OPERATIONS',
          titleKm: 'ប្រតិបត្តិការប្រចាំថ្ងៃ',
          items: [
            {
              path: '/admin',
              exact: true,
              icon: SidebarDashboardIcon,
              labelKm: 'ផ្ទាំងសង្ខេប',
              labelEn: 'Dashboard Overview',
              shortKm: 'សង្ខេប',
              shortEn: 'Overview',
            },
            {
              path: '/pos',
              icon: SidebarPosIcon,
              labelKm: 'ផ្ទាំងគិតប្រាក់ POS',
              labelEn: 'Live POS Register',
              shortKm: 'POS',
              shortEn: 'POS',
            },
            {
              path: '/kds',
              icon: SidebarKdsIcon,
              labelKm: 'អេក្រង់ផ្ទះបាយ KDS',
              labelEn: 'Kitchen KDS Display',
              shortKm: 'KDS',
              shortEn: 'KDS',
            },
          ],
        },
        {
          titleEn: 'CATALOG & FLOOR',
          titleKm: 'កាតាឡុក & ប្លង់តុ',
          items: [
            {
              path: '/admin/menu',
              icon: SidebarMenuIcon,
              labelKm: 'មុខម្ហូប & ប្រភេទ',
              labelEn: 'Menu & Categories',
              shortKm: 'មុខម្ហូប',
              shortEn: 'Menu',
            },
            {
              path: '/admin/tables',
              icon: SidebarTablesIcon,
              labelKm: 'ប្លង់តុ & QR កូដ',
              labelEn: 'Tables & QR Stands',
              shortKm: 'ប្លង់តុ',
              shortEn: 'Tables',
            },
          ],
        },
        {
          titleEn: 'SETTINGS & ACCESS',
          titleKm: 'ការកំណត់ & សិទ្ធិ',
          items: [
            {
              path: '/admin/staff',
              icon: SidebarStaffIcon,
              labelKm: 'បុគ្គលិក & សិទ្ធិ (RBAC)',
              labelEn: 'Staff & Roles (RBAC)',
              shortKm: 'បុគ្គលិក',
              shortEn: 'Staff',
            },
            {
              path: '/admin/settings',
              icon: SidebarSettingsIcon,
              labelKm: 'ការកំណត់ហាង & KHQR',
              labelEn: 'Store & KHQR Setup',
              shortKm: 'កំណត់',
              shortEn: 'Settings',
            },
            {
              path: '/admin/audit-logs',
              icon: SidebarAuditLogsIcon,
              labelKm: 'កំណត់ត្រាសវនកម្ម',
              labelEn: 'Audit Logs',
              shortKm: 'កំណត់ត្រា',
              shortEn: 'Logs',
            },
          ],
        },
      ]

  const isCurrentPath = (path: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === path
    }
    return location.pathname.startsWith(path)
  }

  return (
    <nav
      className={`w-full h-full border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex flex-col justify-between overflow-y-auto overflow-x-hidden shrink-0 transition-[padding] duration-300 ease-in-out motion-reduce:transition-none ${
        isCollapsed ? 'px-2 py-2.5' : 'p-2.5'
      }`}
    >
      <div className={isCollapsed ? 'space-y-2' : 'space-y-3'}>
        {navSections.map((section, sIdx) => (
          <div key={sIdx} className="space-y-0.5">
            {isCollapsed ? (
              sIdx > 0 && <div className="my-1.5 border-t border-zinc-100 dark:border-zinc-800" />
            ) : (
              <div className="px-3 text-[10.5px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-0.5">
                {language === 'km' ? section.titleKm : section.titleEn}
              </div>
            )}

            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon
                const isActive = isCurrentPath(item.path, item.exact)
                const label = language === 'km' ? item.labelKm : item.labelEn
                const shortLabel = language === 'km' ? item.shortKm : item.shortEn

                return isCollapsed ? (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={onCloseMobile}
                    title={label}
                    className="flex flex-col items-center justify-center gap-1 w-full py-1 transition-all group"
                  >
                    <span
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                        isActive
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 shadow-md shadow-zinc-900/20 dark:shadow-black/40'
                          : 'bg-white dark:bg-zinc-900/60 text-zinc-500 shadow-sm shadow-zinc-900/5 group-hover:shadow-md group-hover:text-zinc-900 dark:group-hover:text-zinc-100 group-hover:bg-zinc-100 dark:group-hover:bg-zinc-900'
                      }`}
                    >
                      <Icon className="w-[22px] h-[22px] shrink-0" />
                    </span>
                    <span
                      className={`text-[10px] leading-tight truncate max-w-full text-center transition-colors ${
                        isActive
                          ? 'font-bold text-zinc-950 dark:text-zinc-100'
                          : 'font-medium text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-zinc-100'
                      }`}
                    >
                      {shortLabel}
                    </span>
                  </Link>
                ) : (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={onCloseMobile}
                    title={label}
                    className={`flex items-center gap-3 px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all group ${
                      isActive
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 font-bold shadow-md shadow-zinc-900/20 dark:shadow-black/40'
                        : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:shadow-sm'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 shrink-0 ${
                        isActive
                          ? 'text-white dark:text-zinc-950'
                          : 'text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-zinc-100'
                      }`}
                    />
                    <span className="truncate">{label}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}

      </div>
    </nav>
  )
}
