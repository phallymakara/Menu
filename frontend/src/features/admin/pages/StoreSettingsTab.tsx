import { useEffect, useState, type FC } from 'react'
import { useLanguageStore } from '@/stores/useLanguageStore'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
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

/** Loads the current business and renders its settings form. */
export const StoreSettingsTab: FC = () => {
  const { language } = useLanguageStore()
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
    <div className="max-w-4xl mx-auto w-full py-2 space-y-6">
      {/* 1. Store & KHQR Setup Containers */}
      <StoreSettingsForm key={(directBusiness ?? business).id} business={directBusiness ?? business} />

      {/* Active Branch Overview */}
      {directBranch && (
        <div className="flex items-center justify-between px-5 py-3 rounded-2xl bg-zinc-50/60 dark:bg-zinc-900/40 border border-zinc-200/80 dark:border-zinc-800/80 text-xs shadow-md shadow-zinc-900/8 dark:shadow-black/25">
          <div className="flex items-center gap-2">
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              {language === 'km' ? directBranch.name_km || directBranch.name_en : directBranch.name_en}
            </span>
            {directBranch.code && (
              <span className="font-mono text-zinc-400">({directBranch.code})</span>
            )}
            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium uppercase bg-zinc-200/70 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
              MAIN
            </span>
          </div>
          {directBranch.address && (
            <span className="truncate max-w-xs text-zinc-500 dark:text-zinc-400">{directBranch.address}</span>
          )}
        </div>
      )}

      {/* Branch Payment Timing (Pay First / Pay Later for Currently Selected Branch) */}
      {activeBranch && (() => {
        const activeBiz = directBusiness ?? business
        const defaultPayFirst = getDefaultPayFirstForBusinessType(activeBiz.business_type)
        const effectivePayFirst = activeBranch.pay_first ?? defaultPayFirst
        const isUsingDefault = activeBranch.pay_first === null || activeBranch.pay_first === undefined

        return (
          <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden">
            <div className="px-5 py-3.5 sm:px-6 sm:py-4 border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/40 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm sm:text-base font-semibold text-zinc-950 dark:text-zinc-50">
                  {language === 'km' ? 'លំដាប់ការទូទាត់តាមសាខា (Payment Flow)' : 'Branch Payment Timing'}
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {language === 'km'
                    ? 'ជ្រើសរើសថាតើភ្ញៀវត្រូវបង់ប្រាក់មុន ឬបង់ប្រាក់ពេលក្រោយសម្រាប់សាខាដែលកំពុងជ្រើសរើស'
                    : 'Choose whether guests pay upfront or pay after dining for the selected branch'}
                </p>
              </div>
            </div>

            <div className="px-5 py-3.5 sm:px-6 flex items-center justify-between gap-4">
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
          </div>
        )
      })()}

      {/* 2. Branch Menus & Overrides Container */}
      <div className="space-y-2">
        <h3 className="font-semibold text-sm sm:text-base text-zinc-950 dark:text-zinc-50">
          {language === 'km' ? 'ការកែប្រែទិន្នន័យមុខម្ហូបតាមសាខា' : 'Branch Menu Overrides'}
        </h3>
        <BranchMenuSettings />
      </div>

      {/* 3. Tenant Subscription & Resource Limits */}
      <div className="space-y-2">
        <h3 className="font-semibold text-sm sm:text-base text-zinc-950 dark:text-zinc-50">
          {language === 'km' ? 'គម្រោងសេវាកម្ម និងកម្រិតធនធាន' : 'Subscription & Resource Limits'}
        </h3>
        <TenantSubscriptionCard orgId={orgId} />
      </div>
    </div>
  )
}

const toFormNumber = (value: string | number | null | undefined) =>
  value === null || value === undefined ? '' : String(Number(value))

const StoreSettingsForm: FC<{ business: Business }> = ({ business }) => {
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
    <form onSubmit={handleSave} className="w-full space-y-6">
      {/* 1. Store Identity & Logo */}
      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden shadow-lg shadow-zinc-900/8 dark:shadow-black/30">
        <div className="px-5 py-3.5 sm:px-6 sm:py-4 border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/40">
          <h3 className="text-sm sm:text-base font-semibold text-zinc-950 dark:text-zinc-50">
            {language === 'km' ? '១. ព័ត៌មាន និងរូបសញ្ញាហាង (Store Identity & Logo)' : '1. Store Identity & Logo'}
          </h3>
        </div>
        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-col items-center justify-center gap-2.5 pb-4 border-b border-zinc-100 dark:border-zinc-800/80">
            <label
              title={language === 'km' ? 'បញ្ចូលរូបភាព' : 'Upload Logo'}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/80 hover:border-emerald-500/60 dark:hover:border-emerald-500/60 flex items-center justify-center overflow-hidden shrink-0 shadow-xs transition-all cursor-pointer group"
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
              className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 dark:focus:border-zinc-100 transition-colors shadow-none"
            />
          </div>
        </div>
      </div>

      {/* 2. Currency & Exchange Rates */}
      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden shadow-lg shadow-zinc-900/8 dark:shadow-black/30">
        <div className="px-5 py-3.5 sm:px-6 sm:py-4 border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/40">
          <h3 className="text-sm sm:text-base font-semibold text-zinc-950 dark:text-zinc-50">
            {language === 'km' ? '២. រូបិយប័ណ្ណ និងអត្រាប្តូរប្រាក់ (USD / KHR)' : '2. Currency & Exchange Rates'}
          </h3>
        </div>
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
                triggerClassName="px-3.5 py-2"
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
                placeholder={language === 'km' ? 'បញ្ចូលអត្រាប្តូរប្រាក់' : 'Enter exchange rate'}
                className={`w-full px-3.5 py-2 rounded-xl border bg-white dark:bg-zinc-900/50 text-sm font-mono text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 outline-none transition-colors shadow-none ${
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
                placeholder={language === 'km' ? 'បញ្ចូលអត្រាពន្ធ VAT (%)' : 'Enter VAT (%)'}
                className={`w-full px-3.5 py-2 rounded-xl border bg-white dark:bg-zinc-900/50 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 outline-none transition-colors shadow-none ${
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
                placeholder={language === 'km' ? 'បញ្ចូលថ្លៃសេវា (%)' : 'Enter service charge (%)'}
                className={`w-full px-3.5 py-2 rounded-xl border bg-white dark:bg-zinc-900/50 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 outline-none transition-colors shadow-none ${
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
      </div>

      {/* 3. Telegram Bot Alert */}
      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden shadow-lg shadow-zinc-900/8 dark:shadow-black/30">
        <div className="px-5 py-3.5 sm:px-6 sm:py-4 border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/40">
          <h3 className="text-sm sm:text-base font-semibold text-zinc-950 dark:text-zinc-50">
            {language === 'km' ? '៣. ប្រព័ន្ធជូនដំណឹង Telegram (Bot Alert)' : '3. Telegram Alert Bot'}
          </h3>
        </div>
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
              className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-500 outline-none shadow-none cursor-not-allowed"
            />
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
              {language === 'km'
                ? 'ការជូនដំណឹង Telegram នឹងអាចកំណត់បាន នៅពេលប្រព័ន្ធអាចរក្សាទុក Bot Token ដោយការអ៊ិនគ្រីប។'
                : 'Telegram alerts will be configurable once bot tokens can be stored encrypted.'}
            </p>
          </div>
        </div>
      </div>

      {/* Form Save Button */}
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
          disabled={isSaving}
          className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-xl shadow-lg shadow-emerald-950/25 hover:shadow-xl hover:shadow-emerald-950/30 transition-all"
        >
          {isSaving
            ? (language === 'km' ? 'កំពុងរក្សាទុក...' : 'Saving...')
            : isSaved
            ? (language === 'km' ? 'បានរក្សាទុក!' : 'Saved!')
            : (language === 'km' ? 'រក្សាទុកការកំណត់' : 'Save Changes')}
        </Button>
      </div>
    </form>
  )
}
