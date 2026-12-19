import { useEffect, type FC, type ReactNode } from 'react'
import { X } from '@/components/ui/BrandIcons'
import { cn } from '@/lib/utils'
import { useAnimatedMount } from '@/hooks/useAnimatedMount'
import {
  getAnchoredModalStyle,
  type AnchorRect,
} from '@/features/admin/components/staff/StaffMemberDetailModal'

export interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  description?: string
  headerIcon?: ReactNode
  children: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'full'
  isBottomSheet?: boolean
  anchorRect?: AnchorRect | null
}

export const Modal: FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  headerIcon,
  children,
  size = 'md',
  isBottomSheet = false,
  anchorRect = null,
}) => {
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

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    full: 'max-w-4xl',
  }

  const sizeMaxWidths = {
    sm: 448,
    md: 512,
    lg: 672,
    full: 896,
  }
  const anchoredStyle =
    anchorRect && !isBottomSheet
      ? getAnchoredModalStyle(anchorRect, sizeMaxWidths[size], {
          allowScroll: size !== 'sm',
        })
      : undefined

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto',
        isBottomSheet && 'max-sm:items-end max-sm:p-0'
      )}
    >
      {/* Backdrop */}
      <div
        className={cn(
          'fixed inset-0',
          anchoredStyle ? 'bg-black/15' : 'bg-black/50 backdrop-blur-sm',
          isClosing ? 'modal-backdrop-exit' : 'modal-backdrop-animate'
        )}
        onClick={onClose}
      />

      {/* Dialog Body */}
      <div
        style={anchoredStyle}
        className={cn(
          'relative w-full z-10 overflow-hidden rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl shadow-zinc-950/25 dark:shadow-black/60',
          anchoredStyle ? 'p-5 sm:p-6' : 'p-6 sm:p-7 my-auto',
          isClosing ? 'modal-dialog-exit' : 'modal-dialog-animate',
          !anchoredStyle && sizeClasses[size],
          isBottomSheet &&
            cn(
              'max-sm:m-0 max-sm:max-w-none max-sm:w-full max-sm:rounded-b-none max-sm:rounded-t-3xl max-sm:border-b-0 max-sm:border-x-0 max-sm:p-5 max-sm:pb-[max(1.25rem,env(safe-area-inset-bottom))]',
              isClosing ? 'bottom-sheet-exit' : 'bottom-sheet-animate'
            )
        )}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-start gap-2.5 min-w-0">
            {headerIcon && <div className="shrink-0 mt-0.5">{headerIcon}</div>}
            <div className="min-w-0">
              {title && <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 leading-tight">{title}</h3>}
              {description && <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{description}</p>}
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div
          className={cn(
            'mt-4',
            size !== 'sm' && 'max-h-[75vh] overflow-y-auto pr-1'
          )}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
