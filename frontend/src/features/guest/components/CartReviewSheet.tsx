import { useEffect, type FC } from 'react'
import { X } from '@/components/ui/BrandIcons'
import {
  GuestRemoveBrandIcon,
  GuestSendOrderBrandIcon,
} from './GuestBrandIcons'
import { ItemFallbackIcon } from '../utils/itemFallbackIcon'
import { useAnimatedMount } from '@/hooks/useAnimatedMount'
import { Button } from '@/components/ui/Button'
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay'
import { useCartStore } from '../stores/useCartStore'
import { useLanguageStore } from '@/stores/useLanguageStore'
import type { GuestStorePreset } from '../utils/businessTypeConfig'

export interface CartReviewSheetProps {
  isOpen: boolean
  onClose: () => void
  onSubmitOrder: () => void
  isSubmitting?: boolean
  tableNumber?: string
  errorMessage?: string | null
  storePreset?: GuestStorePreset
  categoryNamesById?: Record<string, string>
}

export const CartReviewSheet: FC<CartReviewSheetProps> = ({
  isOpen,
  onClose,
  onSubmitOrder,
  isSubmitting = false,
  tableNumber,
  errorMessage,
  storePreset,
  categoryNamesById,
}) => {
  const { language } = useLanguageStore()
  const { items, updateQuantity, removeItem, getTotalUSD } = useCartStore()
  const { shouldRender, isClosing } = useAnimatedMount(isOpen, 200)

  useEffect(() => {
    if (shouldRender) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [shouldRender])

  if (!shouldRender) return null

  const total = getTotalUSD()

  const modalTitle = tableNumber
    ? (language === 'km' ? `កន្ត្រកកុម្ម៉ង់ (តុ ${tableNumber})` : `Cart (Table ${tableNumber})`)
    : (language === 'km' ? 'កន្ត្រកកុម្ម៉ង់' : 'Cart')

  return (
    <div className="fixed inset-0 z-50">
      {/* Click-away Backdrop */}
      <div
        className={`fixed inset-0 bg-black/25 backdrop-blur-[1px] ${
          isClosing ? 'modal-backdrop-exit' : 'modal-backdrop-animate'
        }`}
        onClick={onClose}
      />

      {/* Anchored Cart Card: flush bottom sheet on mobile, anchored above Cart button on sm+ */}
      <div className="fixed bottom-0 sm:bottom-24 inset-x-0 z-10 pointer-events-none">
        <div className="max-w-3xl mx-auto px-0 sm:px-6 flex justify-end">
          <div
            className={`pointer-events-auto w-full max-w-none sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-zinc-900 border border-b-0 border-x-0 sm:border sm:border-zinc-200 border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 max-sm:pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl shadow-zinc-950/25 dark:shadow-black/60 min-h-[75svh] max-h-[92svh] sm:min-h-[540px] sm:max-h-[calc(100vh-6.5rem)] flex flex-col ${
              isClosing ? 'modal-dialog-exit bottom-sheet-exit' : 'modal-dialog-animate bottom-sheet-animate'
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 pb-3.5 border-b border-zinc-100 dark:border-zinc-800 shrink-0">
              <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 leading-tight">
                {modalTitle}
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-3.5 flex-1 min-h-0 flex flex-col justify-between space-y-3 pb-1 overflow-y-auto pr-1">
        {items.length === 0 ? (
          <div className="py-12 text-center text-xs text-zinc-400">
            {language === 'km' ? 'មិនទាន់មានមុខម្ហូបក្នុងកន្ត្រកនៅឡើយទេ' : 'Your cart is empty'}
          </div>
        ) : (
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800 flex-1 min-h-0 max-h-[58svh] sm:max-h-[58vh] overflow-y-auto pr-1">
            {items.map((item) => {
              const displayName =
                language === 'km' && item.menu_item.name_km ? item.menu_item.name_km : item.menu_item.name_en
              const variantName = item.variant
                ? language === 'km' && item.variant.name_km
                  ? item.variant.name_km
                  : item.variant.name_en
                : null
              const imageUrl = item.menu_item.image_url

              return (
                <div
                  key={item.cart_item_id}
                  className="py-3 first:pt-1 last:pb-1 flex items-center gap-3"
                >
                  {/* Thumbnail */}
                  <div className="w-12 h-12 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-700/60 overflow-hidden shrink-0 flex items-center justify-center">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt=""
                        aria-hidden="true"
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <ItemFallbackIcon
                        item={item.menu_item}
                        categoryName={categoryNamesById?.[item.menu_item.category_id]}
                        className="w-5 h-5 text-zinc-400 opacity-40"
                      />
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <span className="font-semibold text-sm text-zinc-950 dark:text-zinc-50 truncate leading-tight">
                      {displayName}
                    </span>

                    {(variantName || item.selected_modifiers.length > 0) && (
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate leading-tight">
                        {[
                          variantName,
                          ...item.selected_modifiers.map((m) => m.modifier_option_name),
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    )}

                    {item.special_instructions && (
                      <span className="text-[10px] text-amber-600 dark:text-amber-400 italic truncate leading-tight">
                        "{item.special_instructions}"
                      </span>
                    )}

                    <CurrencyDisplay
                      amountUSD={item.unit_price_usd * item.quantity}
                      className="text-sm font-bold text-emerald-600 dark:text-emerald-400 leading-tight"
                    />
                  </div>

                  {/* Quantity Controls & Remove Action */}
                  <div className="flex items-center gap-1.5 shrink-0 self-center">
                    <div className="flex items-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/80 p-0.5 shadow-2xs">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cart_item_id, item.quantity - 1)}
                        className="w-6 h-6 flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-700 rounded-md transition-colors font-bold text-xs cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        -
                      </button>
                      <span className="w-5 text-center font-mono font-black text-xs text-zinc-900 dark:text-zinc-100">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cart_item_id, item.quantity + 1)}
                        className="w-6 h-6 flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-700 rounded-md transition-colors font-bold text-xs cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.cart_item_id)}
                      className="p-1.5 text-zinc-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                      title={language === 'km' ? 'លុប' : 'Remove'}
                    >
                      <GuestRemoveBrandIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Order Summary Footer */}
        {items.length > 0 && (
          <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
            {/* Total Price at Bottom */}
            <div className="flex items-center justify-between text-sm sm:text-base">
              <span className="font-bold text-zinc-900 dark:text-zinc-100">
                {language === 'km' ? 'សរុប:' : 'Total:'}
              </span>
              <CurrencyDisplay
                amountUSD={total}
                className="font-bold text-base sm:text-lg text-emerald-600 dark:text-emerald-400"
              />
            </div>

            {errorMessage && (
              <p className="text-xs text-red-500 text-center font-medium bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-lg p-2">
                {errorMessage}
              </p>
            )}

            <Button
              variant="primary"
              onClick={onSubmitOrder}
              isLoading={isSubmitting}
              className="w-full justify-center gap-2"
              size="lg"
            >
              <GuestSendOrderBrandIcon className="w-4 h-4" />
              <span>
                {storePreset
                  ? language === 'km'
                    ? storePreset.submitOrderKm
                    : storePreset.submitOrderEn
                  : 'Order'}
              </span>
            </Button>
          </div>
        )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
