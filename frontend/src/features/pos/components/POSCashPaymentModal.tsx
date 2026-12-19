import { useState, useMemo, type FC } from 'react'
import { Check } from '@/components/ui/BrandIcons'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useLanguageStore } from '@/stores/useLanguageStore'
import { calculateCashChange, roundToNearest100Riel } from '../stores/usePOSStore'

const CashSettlementBrandIcon: FC<{ className?: string }> = ({
  className = 'w-6 h-6 shrink-0',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect
      x="2.8"
      y="6"
      width="18.4"
      height="12"
      rx="2.6"
      className="fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.6"
    />
    <circle
      cx="12"
      cy="12"
      r="2.8"
      className="fill-emerald-500/20 stroke-emerald-700 dark:stroke-emerald-300"
      strokeWidth="1.5"
    />
    <circle cx="6.2" cy="12" r="1" className="fill-amber-500" />
    <circle cx="17.8" cy="12" r="1" className="fill-amber-500" />
  </svg>
)

export interface POSCashPaymentModalProps {
  isOpen: boolean
  onClose: () => void
  totalUSD: number
  exchangeRate?: number
  tableNumber?: string
  onConfirmSettlement: (result: {
    tenderedUSD: number
    tenderedKHR: number
    changeUSD: number
    changeKHR: number
  }) => Promise<void>
  isSubmitting?: boolean
}

export const POSCashPaymentModal: FC<POSCashPaymentModalProps> = ({
  isOpen,
  onClose,
  totalUSD,
  exchangeRate = 4100,
  tableNumber = 'T-01',
  onConfirmSettlement,
  isSubmitting = false,
}) => {
  const { language } = useLanguageStore()
  const isKm = language === 'km'

  const [tenderedUSDStr, setTenderedUSDStr] = useState<string>('')
  const [tenderedKHRStr, setTenderedKHRStr] = useState<string>('')
  const [preference, setPreference] = useState<'khr' | 'usd' | 'split'>('khr')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const tenderedUSD = parseFloat(tenderedUSDStr) || 0
  const tenderedKHR = parseInt(tenderedKHRStr, 10) || 0

  const totalKHR = roundToNearest100Riel(totalUSD * exchangeRate)

  // Calculate change with 100-Riel rounding
  const changeResult = useMemo(() => {
    return calculateCashChange(totalUSD, exchangeRate, tenderedUSD, tenderedKHR, preference)
  }, [totalUSD, exchangeRate, tenderedUSD, tenderedKHR, preference])

  const hasTendered = tenderedUSD > 0 || tenderedKHR > 0
  const remainingUSD = Math.max(0, totalUSD - changeResult.total_tendered_usd)

  // Quick Preset Actions
  const handleQuickTenderUSD = (amount: number) => {
    setTenderedUSDStr(amount.toString())
    setTenderedKHRStr('')
    setErrorMsg(null)
  }

  const handleQuickTenderKHR = (amount: number) => {
    setTenderedKHRStr(amount.toString())
    setTenderedUSDStr('')
    setErrorMsg(null)
  }

  const handleExactCash = () => {
    setTenderedUSDStr(totalUSD.toFixed(2))
    setTenderedKHRStr('')
    setErrorMsg(null)
  }

  const handleSettle = async () => {
    if (!changeResult.is_exact_or_sufficient) {
      setErrorMsg(
        isKm
          ? 'ចំនួនទឹកប្រាក់ដែលទទួលបានមិនទាន់គ្រប់គ្រាន់ទេ។'
          : 'Total tendered cash is less than the bill total.'
      )
      return
    }

    try {
      await onConfirmSettlement({
        tenderedUSD,
        tenderedKHR,
        changeUSD: changeResult.change_usd,
        changeKHR: changeResult.change_khr,
      })
      onClose()
    } catch {
      setErrorMsg(
        isKm ? 'មិនអាចទូទាត់ប្រាក់បានទេ។ សូមព្យាយាមម្តងទៀត។' : 'Failed to settle payment.'
      )
    }
  }

  const usdPresets = [10, 20, 50, 100]
  const khrPresets = [50000, 100000]
  const isExactSelected =
    tenderedKHR === 0 && Math.abs(tenderedUSD - totalUSD) < 0.005 && tenderedUSDStr !== ''

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={<CashSettlementBrandIcon />}
      title={
        isKm ? `សាច់ប្រាក់ — តុ ${tableNumber}` : `Cash — Table ${tableNumber}`
      }
      size="md"
      isBottomSheet={true}
    >
      <div className="space-y-6 py-2">
        {/* 1. Grand Total Display */}
        <div className="pb-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 block">
              {isKm ? 'ទឹកប្រាក់ត្រូវទូទាត់' : 'Grand Total Due'}
            </span>
            <div className="text-2xl font-bold text-zinc-950 dark:text-zinc-50 tabular-nums leading-tight mt-0.5">
              ${totalUSD.toFixed(2)}
            </div>
          </div>
          <div className="text-right">
            <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 tabular-nums block">
              @ {exchangeRate.toLocaleString()} ៛/USD
            </span>
            <div className="text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
              {totalKHR.toLocaleString()} ៛
            </div>
          </div>
        </div>

        {/* 2. Quick Tender Buttons */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block">
            {isKm ? 'ជ្រើសរើសទឹកប្រាក់រហ័ស' : 'Quick Tender'}
          </span>
          <div className="flex flex-wrap gap-1.5 text-xs font-semibold tabular-nums">
            <button
              type="button"
              onClick={handleExactCash}
              className={`px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
                isExactSelected
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              {isKm ? `គ្រប់ ($${totalUSD.toFixed(2)})` : `Exact ($${totalUSD.toFixed(2)})`}
            </button>
            {usdPresets.map((amount) => {
              const active = tenderedKHR === 0 && tenderedUSD === amount
              return (
                <button
                  key={`usd-${amount}`}
                  type="button"
                  onClick={() => handleQuickTenderUSD(amount)}
                  className={`px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  ${amount}
                </button>
              )
            })}
            {khrPresets.map((amount) => {
              const active = tenderedUSD === 0 && tenderedKHR === amount
              return (
                <button
                  key={`khr-${amount}`}
                  type="button"
                  onClick={() => handleQuickTenderKHR(amount)}
                  className={`px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  {amount.toLocaleString()} ៛
                </button>
              )
            })}
          </div>
        </div>

        {/* 3. Dual-Currency Tendered Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block px-1">
              {isKm ? 'ទទួលជាដុល្លារ (USD)' : 'USD Received ($)'}
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={tenderedUSDStr}
              onChange={(e) => {
                setTenderedUSDStr(e.target.value)
                setErrorMsg(null)
              }}
              placeholder={isKm ? 'ចំនួនទឹកប្រាក់ទទួល (USD)' : 'Amount received (USD)'}
              className="w-full h-10 px-4 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100 placeholder:font-normal placeholder:text-zinc-400 outline-none focus:border-emerald-600 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block px-1">
              {isKm ? 'ទទួលជារៀល (KHR)' : 'KHR Received (៛)'}
            </label>
            <input
              type="number"
              step="100"
              min="0"
              value={tenderedKHRStr}
              onChange={(e) => {
                setTenderedKHRStr(e.target.value)
                setErrorMsg(null)
              }}
              placeholder={isKm ? 'ចំនួនទឹកប្រាក់ទទួល (KHR)' : 'Amount received (KHR)'}
              className="w-full h-10 px-4 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100 placeholder:font-normal placeholder:text-zinc-400 outline-none focus:border-emerald-600 transition-colors"
            />
          </div>
        </div>

        {/* 4. Change Currency Preference */}
        <div className="flex items-center justify-between gap-3 pt-0.5">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {isKm ? 'រូបិយប័ណ្ណប្រាក់អាប់' : 'Change Preference'}
          </span>
          <div className="inline-flex rounded-full p-0.5 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/70 dark:border-zinc-700/70 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setPreference('khr')}
              className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                preference === 'khr'
                  ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              KHR (៛)
            </button>
            <button
              type="button"
              onClick={() => setPreference('usd')}
              className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                preference === 'usd'
                  ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              USD ($)
            </button>
          </div>
        </div>

        {/* 5. Change Output Summary */}
        <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-2.5 text-xs">
          <div className="flex justify-between items-center text-zinc-500 dark:text-zinc-400">
            <span>{isKm ? 'ប្រាក់ទទួលសរុប' : 'Total Tendered'}</span>
            <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              ${changeResult.total_tendered_usd.toFixed(2)}
            </span>
          </div>

          {hasTendered && !changeResult.is_exact_or_sufficient && (
            <div className="flex justify-between items-center text-amber-600 dark:text-amber-400">
              <span>{isKm ? 'នៅខ្វះ' : 'Remaining Due'}</span>
              <span className="font-semibold tabular-nums">
                ${remainingUSD.toFixed(2)} ({roundToNearest100Riel(remainingUSD * exchangeRate).toLocaleString()} ៛)
              </span>
            </div>
          )}

          <div className="flex justify-between items-center pt-1.5">
            <span className="text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              {isKm ? 'ប្រាក់អាប់ (100៛)' : 'Change Returned'}
            </span>
            <span className="text-base font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {preference === 'usd'
                ? `$${changeResult.change_usd.toFixed(2)} + ${changeResult.change_khr.toLocaleString()} ៛`
                : `${changeResult.change_khr.toLocaleString()} ៛ ($${(changeResult.change_khr / exchangeRate).toFixed(2)})`}
            </span>
          </div>
        </div>

        {/* Inline Error */}
        {errorMsg && (
          <p role="alert" className="text-xs text-rose-600 dark:text-rose-400 text-center">
            {errorMsg}
          </p>
        )}

        {/* 6. Modal Footer Actions */}
        <div className="flex items-center justify-end gap-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-10 px-4 text-xs sm:text-sm font-medium rounded-full"
          >
            {isKm ? 'បោះបង់' : 'Cancel'}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleSettle}
            disabled={!changeResult.is_exact_or_sufficient || isSubmitting}
            isLoading={isSubmitting}
            className="h-10 px-5 text-xs sm:text-sm font-semibold rounded-full bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {!isSubmitting && <Check className="w-4 h-4" />}
            <span>
              {isSubmitting
                ? isKm
                  ? 'កំពុងទូទាត់...'
                  : 'Settling...'
                : isKm
                  ? 'បញ្ជាក់ការគិតប្រាក់'
                  : 'Confirm Payment'}
            </span>
          </Button>
        </div>
      </div>
    </Modal>
  )
}
