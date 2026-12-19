import { useEffect, useState, type FC, type ReactNode } from 'react'
import { useLanguageStore } from '@/stores/useLanguageStore'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import {
  ChevronDown,
} from '@/components/ui/BrandIcons'
import { getApiErrorMessage } from '@/lib/api-error'
import type { components } from '@/types/api'
import {
  useBusinesses,
  useBusiness,
  useBranch,
  useBranches,
  useUpdateBusiness,
  useUpdateBranch,
} from '../hooks/useTenantQueries'
import { getDefaultPayFirstForBusinessType } from '@/features/onboarding/types/onboarding.types'
import { useUploadMedia } from '../hooks/useMediaQueries'
import { BranchMenuSettings } from '../components/menu/BranchMenuSettings'
import { TenantSubscriptionCard } from '../components/settings/TenantSubscriptionCard'
import { EmenuLoader } from '@/components/ui/EmenuLoader'

type Business = components['schemas']['BusinessResponse']

type SettingsGroupKey =
  | 'identity'
  | 'currency'
  | 'telegram'
  | 'payment'
  | 'branchMenu'
  | 'subscription'

interface SettingsGroupCardProps {
  icon: ReactNode
  title: string
  subtitle: string
  isOpen: boolean
  onToggle: () => void
  badge?: ReactNode
  children: ReactNode
}

const StoreIdentitySettingsIcon: FC<{ className?: string }> = ({ className = 'w-6 h-6 shrink-0' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 9.5 5.8 4.4h12.4l1.8 5.1"
      className="fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M4 9.5a2.6 2.6 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.6 2.6 0 0 0 5.3 0"
      className="stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M5.6 11.8v7.6h12.8v-7.6"
      className="fill-emerald-500/8 stroke-zinc-700 dark:stroke-zinc-300"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <rect x="9.8" y="14.2" width="4.4" height="5.2" rx="1" className="fill-emerald-500/25 stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="1.4" />
    <circle cx="17.8" cy="5.6" r="1.4" className="fill-amber-500" />
  </svg>
)

const CurrencyTaxSettingsIcon: FC<{ className?: string }> = ({ className = 'w-6 h-6 shrink-0' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle
      cx="10.5"
      cy="12"
      r="7.2"
      className="fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.6"
    />
    <path
      d="M10.5 7.4v9.2M12.8 9.6c0-1-.9-1.6-2.3-1.6s-2.2.6-2.2 1.6.9 1.5 2.2 1.8 2.3.8 2.3 1.9-1 1.7-2.3 1.7-2.3-.7-2.3-1.7"
      className="stroke-emerald-700 dark:stroke-emerald-300"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <circle
      cx="17.6"
      cy="15.8"
      r="4"
      className="fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400"
      strokeWidth="1.5"
    />
    <path d="M16.2 17.2l2.8-2.8" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.4" strokeLinecap="round" />
    <circle cx="16.2" cy="14.5" r="0.65" className="fill-amber-600 dark:fill-amber-400" />
    <circle cx="19" cy="17.1" r="0.65" className="fill-amber-600 dark:fill-amber-400" />
  </svg>
)

const TelegramAlertSettingsIcon: FC<{ className?: string }> = ({ className = 'w-6 h-6 shrink-0' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M20.4 4.2 3.6 10.6a.7.7 0 0 0 .1 1.3l4.6 1.5 1.8 5.2a.7.7 0 0 0 1.2.2l2.6-2.6 4.1 2.9a.7.7 0 0 0 1.1-.4L21.3 5a.7.7 0 0 0-.9-.8Z"
      className="fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M20.4 4.4 8.5 13.4M13.9 16.2l-2.6-2.8"
      className="stroke-emerald-700 dark:stroke-emerald-300"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="18.6" cy="5.6" r="1.5" className="fill-amber-500" />
  </svg>
)

const PaymentFlowSettingsIcon: FC<{ className?: string }> = ({ className = 'w-6 h-6 shrink-0' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect
      x="3"
      y="5.5"
      width="18"
      height="13"
      rx="3"
      className="fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.6"
    />
    <path d="M3 10h18" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="1.6" />
    <rect x="6" y="13" width="4.5" height="2.6" rx="0.7" className="fill-emerald-600/35 dark:fill-emerald-400/35" />
    <path d="M13.8 14.3h3.6M16 12.8l1.6 1.5-1.6 1.5" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const BranchMenuSettingsIcon: FC<{ className?: string }> = ({ className = 'w-6 h-6 shrink-0' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M5 4.8h14a1.8 1.8 0 0 1 1.8 1.8v10.8a1.8 1.8 0 0 1-1.8 1.8H5a1.8 1.8 0 0 1-1.8-1.8V6.6A1.8 1.8 0 0 1 5 4.8Z"
      className="fill-emerald-500/12 stroke-zinc-700 dark:stroke-zinc-300"
      strokeWidth="1.5"
    />
    <path d="M7.2 9.4h9.6M7.2 14.6h9.6" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="10.2" cy="9.4" r="2" className="fill-white dark:fill-zinc-950 stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="1.6" />
    <circle cx="14.2" cy="14.6" r="2" className="fill-white dark:fill-zinc-950 stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.6" />
  </svg>
)

const SubscriptionSettingsIcon: FC<{ className?: string }> = ({ className = 'w-6 h-6 shrink-0' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 3.8 4 8l8 4.2L20 8l-8-4.2Z"
      className="fill-emerald-500/20 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="m4 12.2 8 4.2 8-4.2"
      className="stroke-emerald-600/80 dark:stroke-emerald-400/80"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="m4 16.2 8 4 8-4"
      className="stroke-amber-600 dark:stroke-amber-400"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const SettingsGroupCard: FC<SettingsGroupCardProps> = ({
  icon,
  title,
  subtitle,
  isOpen,
  onToggle,
  badge,
  children,
}) => (
  <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden shadow-xs shadow-zinc-900/5 dark:shadow-black/20 transition-all">
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      className="w-full px-5 py-4 sm:px-6 flex items-center justify-between gap-4 text-left bg-white dark:bg-zinc-950 hover:bg-zinc-50/80 dark:hover:bg-zinc-900/50 transition-colors cursor-pointer"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        {icon}
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm sm:text-base font-semibold text-zinc-950 dark:text-zinc-50 truncate">
              {title}
            </h3>
            {badge}
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
            {subtitle}
          </p>
        </div>
      </div>
      <ChevronDown
        className={`w-5 h-5 text-zinc-400 shrink-0 transition-transform duration-300 ease-out ${
          isOpen ? 'rotate-180 text-emerald-600 dark:text-emerald-400' : ''
        }`}
      />
    </button>

    <div
      aria-hidden={!isOpen}
      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
      }`}
    >
      <div className="overflow-hidden">
        <div
          className={`border-t border-zinc-100 dark:border-zinc-800/80 transition-transform duration-300 ease-out ${
            isOpen ? 'translate-y-0' : '-translate-y-1'
          }`}
        >
          {children}
        </div>
      </div>
    </div>
  </div>
)

/** Loads the current business and renders its settings form. */
export const StoreSettingsTab: FC = () => {
  const { language } = useLanguageStore()
  const [openGroups, setOpenGroups] = useState<Partial<Record<SettingsGroupKey, boolean>>>({})
  const toggleGroup = (key: SettingsGroupKey) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }))
  }
  const { data: businesses = [], isLoading, isError } = useBusinesses()
  const storedBusinessId = localStorage.getItem('emenu_business_id')
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(() => {
    const saved = localStorage.getItem('emenu_branch_id')
    return saved && saved !== 'all' ? saved : null
  })
  const business = businesses.find((b) => b.id === storedBusinessId) ?? businesses[0]
  const orgId =
    localStorage.getItem('emenu_tenant_id') || localStorage.getItem('emenu_organization_id')

  useEffect(() => {
    const syncBranch = (e?: Event) => {
      const custom = (e as CustomEvent<{ branchId?: string }>)?.detail?.branchId
      const nextId = custom ?? localStorage.getItem('emenu_branch_id')
      setSelectedBranchId(nextId && nextId !== 'all' ? nextId : null)
    }
    window.addEventListener('branch-changed', syncBranch)
    window.addEventListener('emenu:branch-changed', syncBranch)
    return () => {
      window.removeEventListener('branch-changed', syncBranch)
      window.removeEventListener('emenu:branch-changed', syncBranch)
    }
  }, [])

  const { data: directBusiness } = useBusiness(business?.id ?? null)
  const { data: directBranch } = useBranch(business?.id ?? null, selectedBranchId)
  const { data: branches = [] } = useBranches(business?.id ?? null)
  const activeBranch =
    directBranch ?? branches.find((b) => b.id === selectedBranchId) ?? branches[0] ?? null
  const updateBranch = useUpdateBranch()
  const [branchPayError, setBranchPayError] = useState('')

  if (isLoading) {
    return (
      <div className="h-64 flex flex-col items-center justify-center">
        <EmenuLoader
          size="md"
          message={language === 'km' ? 'កំពុងផ្ទុកការកំណត់...' : 'Loading store settings...'}
        />
      </div>
    )
  }
  if (isError || !business) {
    return (
      <p className="max-w-3xl mx-auto py-8 text-sm text-red-600 dark:text-red-400">
        {language === 'km' ? 'មិនអាចផ្ទុកការកំណត់ហាងបានទេ' : 'Could not load the store settings.'}
      </p>
    )
  }

  return (
    <div className="max-w-4xl mx-auto w-full py-2 space-y-2">
      {/* Group 1–3: Store Identity, Currency & Taxes, Telegram Bot */}
      <StoreSettingsForm
        key={(directBusiness ?? business).id}
        business={directBusiness ?? business}
        openGroups={openGroups}
        onToggleGroup={toggleGroup}
      />

      {/* Group 4: Branch Payment Timing (Pay First / Pay Later for Currently Selected Branch) */}
      {activeBranch && (() => {
        const activeBiz = directBusiness ?? business
        const defaultPayFirst = getDefaultPayFirstForBusinessType(activeBiz.business_type)
        const effectivePayFirst = activeBranch.pay_first ?? defaultPayFirst
        const isUsingDefault = activeBranch.pay_first === null || activeBranch.pay_first === undefined

        return (
          <SettingsGroupCard
            icon={<PaymentFlowSettingsIcon className="w-6 h-6 shrink-0" />}
            title={
              language === 'km'
                ? 'លំដាប់ការទូទាត់តាមសាខា (Payment Flow)'
                : 'Branch Payment Timing'
            }
            subtitle={
              language === 'km'
                ? 'ជ្រើសរើសបង់ប្រាក់មុន ឬបង់ប្រាក់ពេលក្រោយសម្រាប់សាខាដែលកំពុងជ្រើសរើស'
                : 'Choose whether guests pay upfront or pay after dining for the selected branch'
            }
            isOpen={!!openGroups.payment}
            onToggle={() => toggleGroup('payment')}
            badge={
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                {language === 'km'
                  ? activeBranch.name_km || activeBranch.name_en
                  : activeBranch.name_en}
              </span>
            }
          >
            <div className="px-5 py-4 sm:px-6 flex items-center justify-between gap-4">
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                    {language === 'km'
                      ? activeBranch.name_km || activeBranch.name_en
                      : activeBranch.name_en}
                  </span>
                  {activeBranch.code && (
                    <span className="text-xs font-mono text-zinc-400">({activeBranch.code})</span>
                  )}
                  {isUsingDefault && (
                    <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                      ({language === 'km' ? 'លំនាំដើម' : 'Default'})
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {effectivePayFirst
                    ? language === 'km'
                      ? 'បង់ប្រាក់មុន (ទូទាត់ពេលកុម្ម៉ង់)'
                      : 'Pay First (Order & pay upfront)'
                    : language === 'km'
                    ? 'បង់ប្រាក់ពេលក្រោយ (ទូទាត់ក្រោយពេលទទួលទាន)'
                    : 'Pay Later (Order now, pay at end)'}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={effectivePayFirst}
                aria-label={
                  language === 'km'
                    ? `ប្តូរការទូទាត់សម្រាប់ ${activeBranch.name_en}`
                    : `Toggle pay first for ${activeBranch.name_en}`
                }
                disabled={updateBranch.isPending}
                onClick={async () => {
                  setBranchPayError('')
                  try {
                    await updateBranch.mutateAsync({
                      businessId: business.id,
                      branchId: activeBranch.id,
                      payload: { pay_first: !effectivePayFirst },
                    })
                  } catch (err) {
                    setBranchPayError(
                      getApiErrorMessage(
                        err,
                        language === 'km'
                          ? 'មិនអាចកែប្រែការកំណត់ការទូទាត់សាខាបានទេ'
                          : 'Could not update branch payment timing.'
                      )
                    )
                  }
                }}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none disabled:opacity-50 ${
                  effectivePayFirst
                    ? 'bg-emerald-600'
                    : 'bg-zinc-200 dark:bg-zinc-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white transition duration-200 ${
                    effectivePayFirst ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
            {branchPayError && (
              <p role="alert" className="px-5 py-2 text-xs text-red-600 dark:text-red-400 border-t border-zinc-100 dark:border-zinc-800">
                {branchPayError}
              </p>
            )}
          </SettingsGroupCard>
        )
      })()}

      {/* Group 5: Branch Menus & Overrides */}
      <SettingsGroupCard
        icon={<BranchMenuSettingsIcon className="w-6 h-6 shrink-0" />}
        title={language === 'km' ? 'ការកែប្រែទិន្នន័យមុខម្ហូបតាមសាខា' : 'Branch Menu Overrides'}
        subtitle={
          language === 'km'
            ? 'កែសម្រួលតម្លៃ និងស្ថានភាពស្តុកមុខម្ហូបសម្រាប់សាខានីមួយៗ'
            : 'Customize menu prices and availability per branch'
        }
        isOpen={!!openGroups.branchMenu}
        onToggle={() => toggleGroup('branchMenu')}
      >
        <BranchMenuSettings />
      </SettingsGroupCard>

      {/* Group 6: Tenant Subscription & Resource Limits */}
      <SettingsGroupCard
        icon={<SubscriptionSettingsIcon className="w-6 h-6 shrink-0" />}
        title={language === 'km' ? 'គម្រោងសេវាកម្ម និងកម្រិតធនធាន' : 'Subscription & Resource Limits'}
        subtitle={
          language === 'km'
            ? 'ពិនិត្យគម្រោងបច្ចុប្បន្ន កម្រិតសាខា និងចំនួនបុគ្គលិក'
            : 'View your active plan, branch quota, and staff limits'
        }
        isOpen={!!openGroups.subscription}
        onToggle={() => toggleGroup('subscription')}
      >
        <TenantSubscriptionCard orgId={orgId} />
      </SettingsGroupCard>
    </div>
  )
}

const toFormNumber = (value: string | number | null | undefined) =>
  value === null || value === undefined ? '' : String(Number(value))

const StoreSettingsForm: FC<{
  business: Business
  openGroups: Partial<Record<SettingsGroupKey, boolean>>
  onToggleGroup: (key: SettingsGroupKey) => void
}> = ({ business, openGroups, onToggleGroup }) => {
  const { language } = useLanguageStore()
  const updateBusiness = useUpdateBusiness()
  const uploadMedia = useUploadMedia(business.id)

  // Store profile & branding
  const [nameEn, setNameEn] = useState(business.name_en || business.name_km || '')
  const [logoUrl, setLogoUrl] = useState<string | null>(business.logo_url || null)
  const [isUploadingLogo, setIsUploadingLogo] = useState(false)

  // Financial settings, starting from what is saved for this business
  const [baseCurrency, setBaseCurrency] = useState<'USD' | 'KHR'>(
    business.base_currency === 'KHR' ? 'KHR' : 'USD'
  )
  const [exchangeRate, setExchangeRate] = useState(toFormNumber(business.exchange_rate))
  const [vatRate, setVatRate] = useState(toFormNumber(business.tax_percentage))
  const [serviceChargeRate, setServiceChargeRate] = useState(
    toFormNumber(business.service_charge_percentage)
  )
  const [isTaxInclusive, setIsTaxInclusive] = useState(business.is_tax_inclusive ?? false)
  const [isServiceChargeInclusive, setIsServiceChargeInclusive] = useState(
    business.is_service_charge_inclusive ?? false
  )

  // Validation & save state
  const [currencyErrors, setCurrencyErrors] = useState<Record<string, string>>({})
  const [isSaved, setIsSaved] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  const initialNameEn = (business.name_en || business.name_km || '').trim()
  const initialBaseCurrency = business.base_currency === 'KHR' ? 'KHR' : 'USD'
  const isDirty =
    nameEn.trim() !== initialNameEn ||
    (logoUrl || null) !== (business.logo_url || null) ||
    baseCurrency !== initialBaseCurrency ||
    Number(exchangeRate || 0) !== Number(toFormNumber(business.exchange_rate) || 0) ||
    Number(vatRate || 0) !== Number(toFormNumber(business.tax_percentage) || 0) ||
    Number(serviceChargeRate || 0) !== Number(toFormNumber(business.service_charge_percentage) || 0) ||
    isTaxInclusive !== (business.is_tax_inclusive ?? false) ||
    isServiceChargeInclusive !== (business.is_service_charge_inclusive ?? false)

  // Validation 1: Currency & Taxes
  const validateCurrency = () => {
    const errs: Record<string, string> = {}
    const parsedExchange = parseFloat(exchangeRate)
    if (!exchangeRate.trim() || isNaN(parsedExchange) || parsedExchange <= 0) {
      errs.exchangeRate = language === 'km' ? 'សូមបញ្ចូលអត្រាប្តូរប្រាក់ឱ្យបានត្រឹមត្រូវ' : 'Please enter a valid exchange rate'
    }
    if (vatRate.trim()) {
      const parsedVat = parseFloat(vatRate)
      if (isNaN(parsedVat) || parsedVat < 0 || parsedVat > 100) {
        errs.vatRate = language === 'km' ? 'អត្រាពន្ធ VAT ត្រូវនៅចន្លោះ ០ ទៅ ១០០' : 'VAT rate must be between 0% and 100%'
      }
    }
    if (serviceChargeRate.trim()) {
      const parsedService = parseFloat(serviceChargeRate)
      if (isNaN(parsedService) || parsedService < 0 || parsedService > 100) {
        errs.serviceChargeRate = language === 'km' ? 'ថ្លៃសេវាត្រូវនៅចន្លោះ ០ ទៅ ១០០' : 'Service charge must be between 0% and 100%'
      }
    }
    setCurrencyErrors(errs)
    return Object.keys(errs).length === 0
  }

  // Unified save handler
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateCurrency()) return

    setSaveError('')
    setIsSaving(true)
    const resolvedName = nameEn.trim() || business.name_en
    try {
      await updateBusiness.mutateAsync({
        businessId: business.id,
        payload: {
          name_en: resolvedName,
          name_km: resolvedName || null,
          logo_url: logoUrl || null,
          base_currency: baseCurrency,
          exchange_rate: exchangeRate,
          tax_percentage: vatRate || '0',
          is_tax_inclusive: isTaxInclusive,
          service_charge_percentage: serviceChargeRate || '0',
          is_service_charge_inclusive: isServiceChargeInclusive,
        },
      })
      if (resolvedName) {
        localStorage.setItem('emenu_business_name_en', resolvedName)
        localStorage.setItem('emenu_business_name_km', resolvedName)
      }
      if (logoUrl) {
        localStorage.setItem('emenu_business_logo', logoUrl)
      } else {
        localStorage.removeItem('emenu_business_logo')
      }
      window.dispatchEvent(
        new CustomEvent('emenu:business-updated', {
          detail: {
            name_en: resolvedName,
            name_km: resolvedName,
            logo_url: logoUrl,
          },
        })
      )
      setIsSaved(true)
      setTimeout(() => setIsSaved(false), 3000)
    } catch (err) {
      setSaveError(
        getApiErrorMessage(
          err,
          language === 'km' ? 'មិនអាចរក្សាទុកការកំណត់បានទេ' : 'Could not save the settings.'
        )
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="w-full space-y-2">
      {/* Group 1: Store Identity & Logo */}
      <SettingsGroupCard
        icon={<StoreIdentitySettingsIcon className="w-6 h-6 shrink-0" />}
        title={
          language === 'km'
            ? 'ព័ត៌មាន និងរូបសញ្ញាហាង (Store Identity & Logo)'
            : 'Store Identity & Logo'
        }
        subtitle={
          language === 'km'
            ? 'កែសម្រួលឈ្មោះហាង និងរូបសញ្ញាម៉ាកយីហោរបស់អ្នក'
            : 'Update your store name and brand logo'
        }
        isOpen={!!openGroups.identity}
        onToggle={() => onToggleGroup('identity')}
      >
        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-col items-center justify-center gap-2.5 pb-4 border-b border-zinc-100 dark:border-zinc-800/80">
            <label
              title={language === 'km' ? 'បញ្ចូលរូបភាព' : 'Upload Logo'}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/80 hover:border-emerald-500/60 dark:hover:border-emerald-500/60 flex items-center justify-center overflow-hidden shrink-0 shadow-none transition-all cursor-pointer group"
            >
              {logoUrl ? (
                <img src={logoUrl} alt="Store logo" className="w-full h-full object-cover" />
              ) : (
                <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 uppercase tracking-wider transition-colors">
                  {isUploadingLogo ? '...' : 'LOGO'}
                </span>
              )}
              <input
                type="file"
                accept="image/*"
                disabled={isUploadingLogo}
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  setIsUploadingLogo(true)
                  try {
                    const { url } = await uploadMedia.mutateAsync(file)
                    setLogoUrl(url)
                  } catch {
                    const fallbackUrl = URL.createObjectURL(file)
                    setLogoUrl(fallbackUrl)
                  } finally {
                    setIsUploadingLogo(false)
                  }
                }}
                className="hidden"
              />
            </label>
            {logoUrl && (
              <button
                type="button"
                onClick={() => setLogoUrl(null)}
                className="inline-flex items-center px-3 py-1 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
              >
                <span>{language === 'km' ? 'លុបចេញ' : 'Remove'}</span>
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block">
              {language === 'km' ? 'ឈ្មោះហាង' : 'Store Name'}
            </label>
            <input
              type="text"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              placeholder={language === 'km' ? 'បញ្ចូលឈ្មោះហាង' : 'Enter store name'}
              className="w-full px-4 py-2 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 dark:focus:border-zinc-100 transition-colors shadow-none"
            />
          </div>
        </div>
      </SettingsGroupCard>

      {/* Group 2: Currency & Exchange Rates */}
      <SettingsGroupCard
        icon={<CurrencyTaxSettingsIcon className="w-6 h-6 shrink-0" />}
        title={
          language === 'km'
            ? 'រូបិយប័ណ្ណ និងអត្រាប្តូរប្រាក់ (USD / KHR)'
            : 'Currency & Exchange Rates'
        }
        subtitle={
          language === 'km'
            ? 'កំណត់រូបិយប័ណ្ណគោល អត្រាប្តូរប្រាក់ VAT និងថ្លៃសេវា'
            : 'Configure base currency, exchange rate, VAT, and service charge'
        }
        isOpen={!!openGroups.currency}
        onToggle={() => onToggleGroup('currency')}
      >
        <div className="p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block">
                {language === 'km' ? 'រូបិយប័ណ្ណគោល (Base Currency)' : 'Base Currency'}
              </label>
              <Select
                value={baseCurrency}
                onChange={(val) => setBaseCurrency(val as 'USD' | 'KHR')}
                size="md"
                className="w-full"
                triggerClassName="px-4 py-2 rounded-full"
                ariaLabel={language === 'km' ? 'រូបិយប័ណ្ណគោល (Base Currency)' : 'Base Currency'}
                options={[
                  { value: 'USD', label: 'USD ($) - United States Dollar' },
                  { value: 'KHR', label: 'KHR (៛) - Cambodian Riel' },
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block">
                {language === 'km' ? 'អត្រាប្តូរប្រាក់ (1 USD = ? KHR)' : 'Exchange Rate (1 USD = ? KHR)'} *
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={exchangeRate}
                onChange={(e) => {
                  const numericVal = e.target.value.replace(/[^0-9]/g, '')
                  setExchangeRate(numericVal)
                  if (currencyErrors.exchangeRate) setCurrencyErrors((prev) => ({ ...prev, exchangeRate: '' }))
                }}
                placeholder={language === 'km' ? 'បញ្ចូលអត្រាប្តូរប្រាក់ (1 USD = ? KHR)' : 'Enter exchange rate (1 USD = ? KHR)'}
                className={`w-full px-4 py-2 rounded-full border bg-white dark:bg-zinc-900/50 text-sm font-sans tabular-nums text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 outline-none transition-colors shadow-none ${
                  currencyErrors.exchangeRate
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-zinc-200 dark:border-zinc-800 focus:border-zinc-900 dark:focus:border-zinc-100'
                }`}
              />
              {currencyErrors.exchangeRate && (
                <div className="text-red-600 dark:text-red-400 text-xs font-normal mt-1">
                  {currencyErrors.exchangeRate}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block">
                {language === 'km' ? 'អត្រាពន្ធ VAT (%)' : 'VAT Tax Rate (%)'}
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={vatRate}
                onChange={(e) => {
                  const numericVal = e.target.value.replace(/[^0-9.]/g, '')
                  setVatRate(numericVal)
                  if (currencyErrors.vatRate) setCurrencyErrors((prev) => ({ ...prev, vatRate: '' }))
                }}
                placeholder={language === 'km' ? 'បញ្ចូលអត្រាពន្ធ VAT (%)' : 'Enter VAT rate (%)'}
                className={`w-full px-4 py-2 rounded-full border bg-white dark:bg-zinc-900/50 text-sm font-sans tabular-nums text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 outline-none transition-colors shadow-none ${
                  currencyErrors.vatRate
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-zinc-200 dark:border-zinc-800 focus:border-zinc-900 dark:focus:border-zinc-100'
                }`}
              />
              {currencyErrors.vatRate && (
                <div className="text-red-600 dark:text-red-400 text-xs font-normal mt-1">
                  {currencyErrors.vatRate}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block">
                {language === 'km' ? 'ថ្លៃសេវា (%)' : 'Service Charge (%)'}
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={serviceChargeRate}
                onChange={(e) => {
                  const numericVal = e.target.value.replace(/[^0-9.]/g, '')
                  setServiceChargeRate(numericVal)
                  if (currencyErrors.serviceChargeRate) setCurrencyErrors((prev) => ({ ...prev, serviceChargeRate: '' }))
                }}
                placeholder={language === 'km' ? 'បញ្ចូលភាគរយថ្លៃសេវា (%)' : 'Enter service charge rate (%)'}
                className={`w-full px-4 py-2 rounded-full border bg-white dark:bg-zinc-900/50 text-sm font-sans tabular-nums text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 outline-none transition-colors shadow-none ${
                  currencyErrors.serviceChargeRate
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-zinc-200 dark:border-zinc-800 focus:border-zinc-900 dark:focus:border-zinc-100'
                }`}
              />
              {currencyErrors.serviceChargeRate && (
                <div className="text-red-600 dark:text-red-400 text-xs font-normal mt-1">
                  {currencyErrors.serviceChargeRate}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <label className="flex items-center gap-2 text-xs font-normal text-zinc-700 dark:text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isTaxInclusive}
                onChange={(e) => setIsTaxInclusive(e.target.checked)}
                className="h-4 w-4 rounded accent-emerald-600 cursor-pointer"
              />
              <span>{language === 'km' ? 'តម្លៃមុខម្ហូបរួមបញ្ចូល VAT រួចហើយ' : 'Menu prices already include VAT'}</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-normal text-zinc-700 dark:text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isServiceChargeInclusive}
                onChange={(e) => setIsServiceChargeInclusive(e.target.checked)}
                className="h-4 w-4 rounded accent-emerald-600 cursor-pointer"
              />
              <span>{language === 'km' ? 'តម្លៃមុខម្ហូបរួមបញ្ចូលថ្លៃសេវារួចហើយ' : 'Menu prices already include the service charge'}</span>
            </label>
          </div>
        </div>
      </SettingsGroupCard>

      {/* Group 3: Telegram Bot Alert */}
      <SettingsGroupCard
        icon={<TelegramAlertSettingsIcon className="w-6 h-6 shrink-0" />}
        title={
          language === 'km'
            ? 'ប្រព័ន្ធជូនដំណឹង Telegram (Bot Alert)'
            : 'Telegram Alert Bot'
        }
        subtitle={
          language === 'km'
            ? 'ភ្ជាប់ Telegram Bot ដើម្បីទទួលការជូនដំណឹងអំពីការកុម្ម៉ង់'
            : 'Connect a Telegram bot for real-time order alerts'
        }
        isOpen={!!openGroups.telegram}
        onToggle={() => onToggleGroup('telegram')}
        badge={
          <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
            {language === 'km' ? 'ឆាប់ៗនេះ' : 'Coming soon'}
          </span>
        }
      >
        <div className="p-5 sm:p-6 space-y-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block">
              Telegram Bot Token
            </label>
            <input
              type="text"
              disabled
              value=""
              placeholder={language === 'km' ? 'មិនទាន់អាចប្រើបាន' : 'Not available yet'}
              className="w-full px-4 py-2 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-500 outline-none shadow-none cursor-not-allowed"
            />
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
              {language === 'km'
                ? 'ការជូនដំណឹង Telegram នឹងអាចកំណត់បាន នៅពេលប្រព័ន្ធអាចរក្សាទុក Bot Token ដោយការអ៊ិនគ្រីប។'
                : 'Telegram alerts will be configurable once bot tokens can be stored encrypted.'}
            </p>
          </div>
        </div>
      </SettingsGroupCard>

      {/* Form Save Button (shown when a store form group is open or has unsaved changes) */}
      {(openGroups.identity || openGroups.currency || openGroups.telegram || isDirty) && (
        <div className="pt-1 flex items-center justify-end">
          {saveError && (
            <p role="alert" className="mr-3 text-xs font-normal text-red-600 dark:text-red-400">
              {saveError}
            </p>
          )}
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={isSaving || !isDirty}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-full shadow-xs disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isSaving
              ? (language === 'km' ? 'កំពុងរក្សាទុក...' : 'Saving...')
              : isSaved
              ? (language === 'km' ? 'បានរក្សាទុក!' : 'Saved!')
              : (language === 'km' ? 'រក្សាទុកការកំណត់' : 'Save Changes')}
          </Button>
        </div>
      )}
    </form>
  )
}
