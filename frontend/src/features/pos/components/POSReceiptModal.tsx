import { useState, useEffect, type FC } from 'react'
import { Printer } from '@/components/ui/BrandIcons'
import QRCode from 'qrcode'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { EmenuLoader } from '@/components/ui/EmenuLoader'
import { useLanguageStore } from '@/stores/useLanguageStore'
import { useSessionPrecheckReceipt, usePaymentReceipt } from '../hooks/useReceiptQueries'
import type { POSPlacedItem } from '../types/pos.types'

const ReceiptBrandIcon: FC<{ className?: string }> = ({
  className = 'w-6 h-6 shrink-0',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M6 3.8h12a1.6 1.6 0 0 1 1.6 1.6v15l-2.4-1.6-2.2 1.6-3-1.8-3 1.8-2.2-1.6L4.4 20.4v-15A1.6 1.6 0 0 1 6 3.8Z"
      className="fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M8.5 8.8h7M8.5 12h7M8.5 15.2h4" className="stroke-emerald-700 dark:stroke-emerald-300" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="15.8" cy="15.2" r="1" className="fill-amber-500" />
  </svg>
)

export interface POSReceiptModalProps {
  isOpen: boolean
  onClose: () => void
  tableNumber?: string
  branchName?: string
  totalUSD: number
  totalKHR: number
  subtotalUSD: number
  serviceChargeUSD?: number
  taxUSD: number
  paymentMethod?: string
  receiptNumber?: string
  items?: POSPlacedItem[]
  businessId?: string | null
  branchId?: string | null
  sessionId?: string | null
  paymentId?: string | null
}

export const POSReceiptModal: FC<POSReceiptModalProps> = ({
  isOpen,
  onClose,
  tableNumber = '',
  branchName = '',
  totalUSD,
  totalKHR,
  subtotalUSD,
  serviceChargeUSD = 0,
  taxUSD,
  paymentMethod = 'CASH',
  receiptNumber = '',
  items = [],
  businessId = null,
  branchId = null,
  sessionId = null,
  paymentId = null,
}) => {
  const { language } = useLanguageStore()
  const isKm = language === 'km'
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('')

  useEffect(() => {
    if (!isOpen) return
    const payload = `KHQR:PAYMENT:TABLE=${tableNumber}:REF=${receiptNumber}:USD=${totalUSD.toFixed(2)}:KHR=${totalKHR}`
    QRCode.toDataURL(payload, {
      width: 140,
      margin: 1,
      color: {
        dark: '#09090b',
        light: '#ffffff',
      },
    })
      .then(setQrCodeUrl)
      .catch(() => {})
  }, [isOpen, tableNumber, receiptNumber, totalUSD, totalKHR])

  // Fetch server-rendered receipt or pre-check slip when IDs are available
  const { data: precheckHtml, isLoading: isPrecheckLoading } = useSessionPrecheckReceipt(
    businessId,
    branchId,
    sessionId,
    {
      format: 'html',
      width: '80mm',
      lang: 'bilingual',
      enabled: isOpen && !!businessId && !!branchId && !!sessionId && !paymentId,
    }
  )

  const { data: paymentHtml, isLoading: isPaymentLoading } = usePaymentReceipt(
    businessId,
    branchId,
    paymentId,
    {
      format: 'html',
      width: '80mm',
      lang: 'bilingual',
      enabled: isOpen && !!businessId && !!branchId && !!paymentId,
    }
  )

  const serverHtml = (typeof paymentHtml === 'string' ? paymentHtml : null) || (typeof precheckHtml === 'string' ? precheckHtml : null)
  const isLoading = isPrecheckLoading || isPaymentLoading

  const handlePrint = () => {
    window.print()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      headerIcon={<ReceiptBrandIcon />}
      title={isKm ? 'វិក្កយបត្រផ្លូវការ (Sales Receipt)' : 'Official Sales Receipt'}
      size="sm"
    >
      <div className="space-y-4 pb-2">
        {isLoading ? (
          <div className="py-8 flex flex-col items-center justify-center">
            <EmenuLoader
              size="sm"
              message={isKm ? 'កំពុងបង្កើតវិក្កយបត្រ...' : 'Generating receipt slip...'}
            />
          </div>
        ) : serverHtml ? (
          /* Server-Rendered Thermal Receipt (Zero Shadows, Clean Border) */
          <div
            id="pos-thermal-receipt"
            className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 max-h-96 overflow-y-auto text-zinc-950 dark:text-zinc-50 text-xs"
            dangerouslySetInnerHTML={{ __html: serverHtml }}
          />
        ) : (
          /* Client Receipt with Subtle Brand Styling */
          <div
            id="pos-thermal-receipt"
            className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 border-t-[3px] border-t-emerald-600 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 font-sans text-xs space-y-3"
          >
            {/* Header */}
            <div className="text-center space-y-0.5 border-b border-dashed border-zinc-200 dark:border-zinc-800 pb-2.5">
              {branchName && (
                <h4 className="font-bold text-base tracking-wide text-zinc-950 dark:text-zinc-50">
                  {branchName}
                </h4>
              )}
              <p className="text-[11px] text-zinc-400 tabular-nums">{new Date().toLocaleString()}</p>
            </div>

            {/* Table & Metadata (Emphasized Table Label) */}
            {(tableNumber || receiptNumber) && (
              <div className="flex items-center justify-between gap-2 border-b border-dashed border-zinc-200 dark:border-zinc-800 pb-2.5">
                {tableNumber ? (
                  <span className="text-base sm:text-lg font-extrabold text-zinc-950 dark:text-zinc-50 tracking-tight">
                    {isKm ? 'តុ' : 'Table'}: {tableNumber}
                  </span>
                ) : (
                  <span />
                )}
                {receiptNumber && (
                  <span className="text-xs font-semibold text-zinc-500 tabular-nums">
                    #{receiptNumber}
                  </span>
                )}
              </div>
            )}

            {/* Ordered Items List */}
            {items.length > 0 && (
              <div className="space-y-2 border-b border-dashed border-zinc-200 dark:border-zinc-800 pb-2.5">
                <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  <span>{isKm ? 'មុខម្ហូប' : 'Item'}</span>
                  <span>{isKm ? 'សរុប' : 'Amount'}</span>
                </div>
                <div className="space-y-1.5">
                  {items.map((item) => {
                    const name =
                      isKm && item.item_name_km ? item.item_name_km : item.item_name_en
                    const lineTotal = Number(
                      item.subtotal_usd ?? item.unit_price_usd * item.quantity
                    )
                    return (
                      <div
                        key={item.id}
                        className="flex items-start justify-between gap-2 text-xs leading-snug"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-zinc-900 dark:text-zinc-100 font-medium">
                            <span className="font-bold tabular-nums mr-1.5">
                              {item.quantity}×
                            </span>
                            <span>{name}</span>
                            {item.variant_name_en && (
                              <span className="text-zinc-500 text-[11px] ml-1">
                                ({item.variant_name_en})
                              </span>
                            )}
                          </div>
                          {item.modifiers_summary && (
                            <p className="text-[10px] text-zinc-400 pl-5 leading-tight">
                              + {item.modifiers_summary}
                            </p>
                          )}
                          {item.special_instructions && (
                            <p className="text-[10px] text-amber-600 dark:text-amber-400 italic pl-5 leading-tight">
                              "{item.special_instructions}"
                            </p>
                          )}
                        </div>
                        <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100 shrink-0">
                          ${lineTotal.toFixed(2)}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Totals */}
            <div className="space-y-1.5 pt-0.5 text-xs tabular-nums">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>${subtotalUSD.toFixed(2)}</span>
              </div>
              {serviceChargeUSD > 0 && (
                <div className="flex justify-between text-zinc-500">
                  <span>{isKm ? 'សេវាបន្ថែម:' : 'Service Charge:'}</span>
                  <span>${serviceChargeUSD.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-500">
                <span>VAT (10%):</span>
                <span>${taxUSD.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm border-t border-zinc-200 dark:border-zinc-800 pt-1.5">
                <span>TOTAL (USD):</span>
                <span>${totalUSD.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-emerald-600 dark:text-emerald-400">
                <span>TOTAL (KHR):</span>
                <span>{totalKHR.toLocaleString()} ៛</span>
              </div>
              <div className="flex justify-between text-[11px] text-zinc-500 pt-1">
                <span>Payment Method:</span>
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">{paymentMethod}</span>
              </div>
            </div>

            {/* QR Payment Below Total */}
            <div className="pt-2.5 pb-1 border-t border-dashed border-zinc-200 dark:border-zinc-800 flex flex-col items-center justify-center space-y-1.5 text-center">
              <span className="text-[10px] font-bold tracking-wider uppercase text-zinc-600 dark:text-zinc-400">
                {isKm ? 'ស្កេនទូទាត់ប្រាក់ (SCAN TO PAY)' : 'SCAN TO PAY (KHQR)'}
              </span>
              {qrCodeUrl ? (
                <div className="p-1.5 bg-white rounded-lg border border-zinc-200">
                  <img src={qrCodeUrl} alt="KHQR Payment QR" className="w-28 h-28 object-contain" />
                </div>
              ) : (
                <div className="w-28 h-28 bg-zinc-100 dark:bg-zinc-800 animate-pulse rounded-lg" />
              )}
              <span className="text-[10px] text-zinc-400">
                Bakong / All Banks Accepted
              </span>
            </div>

            {/* Footer & Subtle System Branding */}
            <div className="text-center pt-3 border-t border-dashed border-zinc-200 dark:border-zinc-800 space-y-2 text-[11px] text-zinc-500">
              <div className="space-y-0.5">
                <p>សូមអរគុណ! សូមអញ្ជើញមកម្តងទៀត</p>
                <p>Thank you! Please visit again</p>
              </div>
              <div className="flex items-center justify-center gap-1.5 pt-1 text-[10px] text-zinc-400">
                <img src="/logo-mark.svg" alt="" aria-hidden="true" className="w-3.5 h-3.5 object-contain opacity-85" />
                <span>
                  Powered by{' '}
                  <span className="font-bold text-zinc-600 dark:text-zinc-300">
                    <span className="text-emerald-600 dark:text-emerald-400">e</span>Menu
                  </span>
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handlePrint}
            className="flex-1 h-10 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs"
          >
            <Printer className="w-4 h-4" />
            <span>{isKm ? 'ព្រីនវិក្កយបត្រ' : 'Print Receipt'}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="h-10 px-5 rounded-full font-semibold text-xs"
          >
            {isKm ? 'បិទ' : 'Close'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
