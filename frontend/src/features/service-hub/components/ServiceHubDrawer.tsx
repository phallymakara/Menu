import { useMemo, useState, type FC } from 'react'
import { CheckCircle2, Clock, Volume2, VolumeX, X } from '@/components/ui/BrandIcons'
import { Button } from '@/components/ui/Button'
import { EmenuLoader } from '@/components/ui/EmenuLoader'
import { useLanguageStore } from '@/stores/useLanguageStore'
import { playSuccessSound } from '@/lib/audio'
import { getApiErrorStatus } from '@/lib/api-error'
import type { StaffServiceRequest } from '../types/serviceHub.types'
import { useServiceHubStore } from '../stores/useServiceHubStore'
import { useNow } from '../hooks/useNow'
import {
  useAcknowledgeServiceRequest,
  useBranchServiceRequests,
  useResolveServiceRequest,
} from '../hooks/useServiceRequestQueries'
import {
  formatElapsed,
  getSlaLevel,
  interpolate,
  secondsSince,
  serviceRequestTypeLabelKey,
  sortServiceQueue,
  staffActionErrorKey,
  type SlaLevel,
} from '../utils/serviceRequests'
import { SERVICE_REQUEST_TYPE_ICONS, ServiceHubBrandIcon } from './serviceRequestIcons'
import { useAnimatedMount } from '@/hooks/useAnimatedMount'

export interface ServiceHubDrawerProps {
  businessId: string | null
  branchId: string | null
}

const SLA_CARD_STYLES: Record<SlaLevel, string> = {
  critical: 'border-red-300 dark:border-red-800/80 bg-red-50/25 dark:bg-red-950/15',
  warning: 'border-amber-300 dark:border-amber-800/80 bg-amber-50/25 dark:bg-amber-950/15',
  normal: 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900',
}

const SLA_TIMER_STYLES: Record<SlaLevel, string> = {
  critical: 'text-red-600 dark:text-red-400 font-semibold',
  warning: 'text-amber-600 dark:text-amber-400 font-semibold',
  normal: 'text-zinc-500 dark:text-zinc-400 font-medium',
}

/** POS slide-over listing the branch's guest service requests, live. */
export const ServiceHubDrawer: FC<ServiceHubDrawerProps> = ({ businessId, branchId }) => {
  const isDrawerOpen = useServiceHubStore((state) => state.isDrawerOpen)
  const { shouldRender, isClosing } = useAnimatedMount(isDrawerOpen, 200)
  // Mount the panel only while open (or animating out), so its one-second timer does not tick in the background.
  if (!shouldRender) return null
  return <ServiceHubDrawerPanel businessId={businessId} branchId={branchId} isClosing={isClosing} />
}

const ServiceHubDrawerPanel: FC<ServiceHubDrawerProps & { isClosing: boolean }> = ({
  businessId,
  branchId,
  isClosing,
}) => {
  const { language, t } = useLanguageStore()
  const { toggleDrawer, isMuted, toggleMute } = useServiceHubStore()
  const { data, isLoading, isError, refetch } = useBranchServiceRequests(businessId, branchId)
  const acknowledge = useAcknowledgeServiceRequest(businessId, branchId)
  const resolve = useResolveServiceRequest(businessId, branchId)
  const [actionErrorKey, setActionErrorKey] = useState<string | null>(null)
  const now = useNow()

  const queue = useMemo(() => sortServiceQueue(data ?? []), [data])

  const runAction = (
    mutation: typeof acknowledge | typeof resolve,
    request: StaffServiceRequest
  ) => {
    setActionErrorKey(null)
    mutation.mutate(request.id, {
      onSuccess: () => {
        if (!isMuted) playSuccessSound()
      },
      onError: (err) => setActionErrorKey(staffActionErrorKey(getApiErrorStatus(err))),
    })
  }

  const isBusy = (request: StaffServiceRequest) =>
    (acknowledge.isPending && acknowledge.variables === request.id) ||
    (resolve.isPending && resolve.variables === request.id)

  const areaName = (request: StaffServiceRequest) =>
    (language === 'km' && request.dining_area_name_km) || request.dining_area_name_en || null

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm ${isClosing ? 'modal-backdrop-exit' : 'modal-backdrop-animate'}`}
        onClick={toggleDrawer}
      />

      {/* Drawer body matching system modal surface */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-hub-title"
        className={`relative w-full max-w-md bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 sm:rounded-l-3xl shadow-2xl shadow-zinc-950/20 dark:shadow-black/50 z-10 flex flex-col justify-between h-full overflow-hidden ${isClosing ? 'drawer-panel-exit' : 'drawer-panel-animate'}`}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <ServiceHubBrandIcon className="w-6 h-6 shrink-0" />
            <div className="min-w-0">
              <h3
                id="service-hub-title"
                className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 leading-tight truncate"
              >
                {t('serviceHub.staff.title')}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 tabular-nums">
                {interpolate(t('serviceHub.staff.activeCount'), { count: queue.length })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleMute}
              className={`rounded-full p-2 border transition-colors ${
                isMuted
                  ? 'border-amber-300 dark:border-amber-700 text-amber-600 dark:text-amber-400 hover:bg-amber-50/50 dark:hover:bg-amber-950/20'
                  : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400'
              }`}
              title={t(isMuted ? 'serviceHub.staff.unmute' : 'serviceHub.staff.mute')}
              aria-label={t(isMuted ? 'serviceHub.staff.unmute' : 'serviceHub.staff.mute')}
              aria-pressed={isMuted}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={toggleDrawer}
              aria-label={t('serviceHub.staff.close')}
              className="rounded-full p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Request queue */}
        <div className="p-5 flex-1 overflow-y-auto space-y-3">
          {actionErrorKey && (
            <p role="alert" className="text-xs text-red-500 text-center font-medium">
              {t(actionErrorKey)}
            </p>
          )}

          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center">
              <EmenuLoader size="sm" message={t('serviceHub.staff.loading')} />
            </div>
          ) : isError && queue.length === 0 ? (
            <div className="py-20 text-center text-xs space-y-3">
              <p className="text-red-500 font-medium">{t('serviceHub.staff.loadError')}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                className="rounded-full"
              >
                {t('serviceHub.staff.retry')}
              </Button>
            </div>
          ) : queue.length === 0 ? (
            <div className="py-20 text-center text-xs text-zinc-400 space-y-2">
              <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500" />
              <p className="font-semibold text-sm text-zinc-800 dark:text-zinc-200">
                {t('serviceHub.staff.emptyTitle')}
              </p>
              <p className="text-zinc-500 dark:text-zinc-400">{t('serviceHub.staff.emptyBody')}</p>
            </div>
          ) : (
            queue.map((request) => {
              const Icon = SERVICE_REQUEST_TYPE_ICONS[request.request_type]
              const isAcknowledged = request.status === 'acknowledged'
              const busy = isBusy(request)
              const area = areaName(request)
              const sla = getSlaLevel(request.created_at, now)

              return (
                <div
                  key={request.id}
                  className={`p-4 rounded-2xl border ${SLA_CARD_STYLES[sla]} space-y-3 transition-colors`}
                >
                  {/* Card header: table and time waited */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-5 h-5 shrink-0" />
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-zinc-950 dark:text-zinc-50 leading-tight truncate">
                          {interpolate(t('serviceHub.staff.table'), { table: request.table_number })}
                        </h4>
                        {area && (
                          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium block truncate mt-0.5">
                            {area}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className={`flex items-center gap-1 font-sans tabular-nums text-xs shrink-0 ${SLA_TIMER_STYLES[sla]}`}>
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatElapsed(secondsSince(request.created_at, now))}</span>
                    </div>
                  </div>

                  {/* Request type and note */}
                  <div className="text-xs space-y-1 pl-7">
                    <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {t(serviceRequestTypeLabelKey(request.request_type))}
                    </div>
                    {request.note && (
                      <p className="text-[11px] text-amber-700 dark:text-amber-300 italic break-words">
                        "{request.note}"
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="pt-2.5 border-t border-zinc-100 dark:border-zinc-800 flex items-center gap-2">
                    {isAcknowledged ? (
                      <span className="flex-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1.5 min-w-0">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">
                          {request.acknowledged_by_name
                            ? interpolate(t('serviceHub.staff.takenBy'), {
                                name: request.acknowledged_by_name,
                              })
                            : t('serviceHub.staff.inProgress')}
                        </span>
                      </span>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => runAction(acknowledge, request)}
                        className="flex-1 rounded-full"
                      >
                        {t('serviceHub.staff.acknowledge')}
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={busy}
                      onClick={() => runAction(resolve, request)}
                      className="flex-1 rounded-full"
                    >
                      {t('serviceHub.staff.markDone')}
                    </Button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
