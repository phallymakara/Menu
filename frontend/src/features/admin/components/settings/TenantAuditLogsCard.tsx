import { useMemo, useState, type FC } from 'react'
import { useLanguageStore } from '@/stores/useLanguageStore'
import { Button } from '@/components/ui/Button'
import { EmenuLoader } from '@/components/ui/EmenuLoader'
import { Select } from '@/components/ui/Select'
import { useTenantAuditLogs, type AuditLogResponse } from '../../hooks/useSubscriptionQueries'
import { useStaffMembers } from '../../hooks/useStaffQueries'
import { useBusinesses, useBranches } from '../../hooks/useTenantQueries'

interface TenantAuditLogsCardProps {
  orgId: string | null
}

const ACTION_LABELS: Record<string, { en: string; km: string }> = {
  'member.invite': { en: 'Member Invited', km: 'អញ្ជើញបុគ្គលិក' },
  'order.void': { en: 'Order Voided', km: 'លុបការកុម្ម៉ង់' },
  'branch.switch': { en: 'Branch Switched', km: 'ប្តូរសាខា' },
  'subscription.change': { en: 'Subscription Changed', km: 'ប្តូរគម្រោងសេវាកម្ម' },
}

const RESOURCE_LABELS: Record<string, { en: string; km: string }> = {
  member: { en: 'Staff Member', km: 'បុគ្គលិក' },
  user: { en: 'User', km: 'អ្នកប្រើប្រាស់' },
  order: { en: 'Order', km: 'ការកុម្ម៉ង់' },
  branch: { en: 'Branch', km: 'សាខា' },
  organization: { en: 'Organization', km: 'អង្គភាព' },
}

function formatActionLabel(action: string, isKm: boolean): string {
  const mapped = ACTION_LABELS[action]
  if (mapped) return isKm ? mapped.km : mapped.en
  return action
    .split(/[._-]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function formatResourceTypeLabel(resourceType: string, isKm: boolean): string {
  const mapped = RESOURCE_LABELS[resourceType.toLowerCase()]
  if (mapped) return isKm ? mapped.km : mapped.en
  return resourceType
    .split(/[._-]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function getDetailValue(
  details: Record<string, unknown> | null | undefined,
  keys: string[]
): string | null {
  if (!details || typeof details !== 'object') return null
  for (const key of keys) {
    const val = details[key]
    if (typeof val === 'string' && val.trim()) return val.trim()
  }
  return null
}

function formatAuditDetails(details?: Record<string, unknown> | null): string {
  if (!details || typeof details !== 'object') return '—'
  const entries = Object.entries(details).filter(
    ([, v]) => v !== null && v !== undefined && v !== ''
  )
  if (entries.length === 0) return '—'
  return entries
    .map(([k, v]) => `${k.replace(/_/g, ' ')}: ${typeof v === 'object' ? JSON.stringify(v) : String(v)}`)
    .join(' · ')
}

export const TenantAuditLogsCard: FC<TenantAuditLogsCardProps> = ({ orgId }) => {
  const { language } = useLanguageStore()
  const isKm = language === 'km'

  const [page, setPage] = useState(1)
  const [actionFilter, setActionFilter] = useState<string>('')
  const [resourceFilter, setResourceFilter] = useState<string>('')

  const { data: auditData, isLoading, error } = useTenantAuditLogs(orgId, {
    page,
    page_size: 25,
    action: actionFilter || undefined,
    resource_type: resourceFilter || undefined,
  })
  const { data: staffMembers = [] } = useStaffMembers(orgId)
  const { data: businesses = [] } = useBusinesses()
  const activeBusinessId = localStorage.getItem('emenu_business_id') || businesses[0]?.id || null
  const { data: branches = [] } = useBranches(activeBusinessId)

  const userMap = useMemo(() => {
    const map = new Map<string, string>()
    for (const m of staffMembers) {
      const displayName = m.full_name || m.email || m.phone
      if (m.user_id && displayName) {
        map.set(m.user_id, displayName)
      }
      if (m.id && displayName) {
        map.set(m.id, displayName)
      }
    }
    return map
  }, [staffMembers])

  const branchMap = useMemo(() => {
    const map = new Map<string, string>()
    for (const b of branches) {
      const name = isKm && b.name_km ? b.name_km : b.name_en
      if (name) {
        map.set(b.id, name)
      }
    }
    return map
  }, [branches, isKm])

  if (!orgId) return null

  const items = auditData?.items || []
  const totalPages = auditData?.total_pages || 1

  return (
    <div className="w-full h-full min-h-0 flex flex-col rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm">
      {/* Filter Controls */}
      <div className="px-5 py-3.5 sm:px-6 sm:py-4 border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/40 rounded-t-2xl flex items-center justify-start gap-3 flex-wrap">
        {/* Action / Resource Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <Select
            value={actionFilter}
            onChange={(val) => {
              setActionFilter(val)
              setPage(1)
            }}
            ariaLabel={isKm ? 'តម្រងសកម្មភាព' : 'Filter by action'}
            options={[
              { value: '', label: isKm ? 'គ្រប់សកម្មភាព' : 'All Actions' },
              { value: 'member.invite', label: formatActionLabel('member.invite', isKm) },
              { value: 'order.void', label: formatActionLabel('order.void', isKm) },
              { value: 'branch.switch', label: formatActionLabel('branch.switch', isKm) },
              { value: 'subscription.change', label: formatActionLabel('subscription.change', isKm) },
            ]}
          />

          <Select
            value={resourceFilter}
            onChange={(val) => {
              setResourceFilter(val)
              setPage(1)
            }}
            ariaLabel={isKm ? 'តម្រងធនធាន' : 'Filter by resource'}
            options={[
              { value: '', label: isKm ? 'គ្រប់ធនធាន' : 'All Resources' },
              { value: 'member', label: formatResourceTypeLabel('member', isKm) },
              { value: 'order', label: formatResourceTypeLabel('order', isKm) },
              { value: 'branch', label: formatResourceTypeLabel('branch', isKm) },
              { value: 'organization', label: formatResourceTypeLabel('organization', isKm) },
            ]}
          />
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-between px-5 pt-4 pb-3 sm:px-6 sm:pt-5 sm:pb-4 space-y-4 min-h-0">
        {/* Table Container */}
        {isLoading ? (
          <div className="flex-1 py-12 flex justify-center items-center">
            <EmenuLoader />
          </div>
        ) : error ? (
          <div className="flex-1 flex items-center justify-center">
            <p className="py-6 text-center text-xs text-rose-500">
              {isKm ? 'មិនអាចទាញយកកំណត់ត្រាបានទេ' : 'Unable to load audit logs'}
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="flex-1 py-10 flex items-center justify-center text-center space-y-1">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {isKm ? 'មិនមានសកម្មភាពដែលត្រូវបង្ហាញទេ' : 'No activity logged yet'}
            </p>
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-white dark:bg-zinc-950 z-10">
                <tr className="border-b border-zinc-100 dark:border-zinc-800/80 text-zinc-500 dark:text-zinc-400 uppercase text-xs sm:text-[13px] tracking-wide">
                  <th className="py-3 pr-4 font-semibold whitespace-nowrap">{isKm ? 'កាលបរិច្ឆេទ' : 'Timestamp'}</th>
                  <th className="py-3 pr-4 font-semibold whitespace-nowrap">{isKm ? 'អ្នកប្រើប្រាស់' : 'User'}</th>
                  <th className="py-3 pr-4 font-semibold whitespace-nowrap">{isKm ? 'សកម្មភាព' : 'Action'}</th>
                  <th className="py-3 pr-4 font-semibold whitespace-nowrap">{isKm ? 'ធនធាន' : 'Resource'}</th>
                  <th className="py-3 pr-4 font-semibold whitespace-nowrap">{isKm ? 'ព័ត៌មានលម្អិត' : 'Details'}</th>
                  <th className="py-3 font-semibold text-right whitespace-nowrap">{isKm ? 'អាសយដ្ឋាន IP' : 'IP Address'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 font-mono text-[11px]">
                {items.map((log: AuditLogResponse) => {
                  const actorName = log.user_id
                    ? userMap.get(log.user_id) ||
                      getDetailValue(log.details, ['full_name', 'user_name', 'staff_name', 'email']) ||
                      log.user_id.slice(0, 8)
                    : isKm
                    ? 'ប្រព័ន្ធ'
                    : 'System'
                  const detailsText = formatAuditDetails(log.details)
                  const resolvedResourceName = log.resource_id
                    ? (log.resource_type === 'branch'
                        ? branchMap.get(log.resource_id) ||
                          getDetailValue(log.details, ['branch_name', isKm ? 'name_km' : 'name_en', 'name_en', 'name'])
                        : log.resource_type === 'member' || log.resource_type === 'user'
                        ? userMap.get(log.resource_id) ||
                          getDetailValue(log.details, ['full_name', 'user_name', 'email'])
                        : getDetailValue(log.details, [
                            isKm ? 'name_km' : 'name_en',
                            'name_en',
                            'name',
                            'table_number',
                            'order_number',
                            'code',
                          ])) || log.resource_id.slice(0, 8)
                    : null
                  const resourceTypeLabel = log.resource_type
                    ? formatResourceTypeLabel(log.resource_type, isKm)
                    : null
                  const resourceLabel = resourceTypeLabel
                    ? resolvedResourceName
                      ? `${resourceTypeLabel} (${resolvedResourceName})`
                      : resourceTypeLabel
                    : '—'

                  return (
                    <tr key={log.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30">
                      <td className="py-2.5 pr-4 text-zinc-500 dark:text-zinc-400 font-sans font-normal whitespace-nowrap">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="py-2.5 pr-4 text-zinc-800 dark:text-zinc-200 font-sans font-medium whitespace-nowrap">
                        {actorName}
                      </td>
                      <td className="py-2.5 pr-4 font-sans text-xs font-medium text-zinc-800 dark:text-zinc-200 whitespace-nowrap">
                        {formatActionLabel(log.action, isKm)}
                      </td>
                      <td className="py-2.5 pr-4 text-zinc-600 dark:text-zinc-400 font-normal whitespace-nowrap">
                        {resourceLabel}
                      </td>
                      <td
                        className="py-2.5 pr-4 text-zinc-500 dark:text-zinc-400 font-sans font-normal max-w-[260px] truncate"
                        title={detailsText !== '—' ? detailsText : undefined}
                      >
                        {detailsText}
                      </td>
                      <td className="py-2.5 text-right text-zinc-400 font-normal whitespace-nowrap">
                        {log.ip_address || '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500">
            <span>
              {isKm ? 'ទំព័រ' : 'Page'} {page} {isKm ? 'នៃ' : 'of'} {totalPages} ({auditData?.total ?? 0}{' '}
              {isKm ? 'កំណត់ត្រា' : 'records'})
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 rounded-lg text-xs font-normal"
              >
                {isKm ? 'មុន' : 'Prev'}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1 rounded-lg text-xs font-normal"
              >
                {isKm ? 'បន្ទាប់' : 'Next'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
