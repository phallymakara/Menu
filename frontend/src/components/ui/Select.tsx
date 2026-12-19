import { useState, useRef, useEffect, type FC } from 'react'
import { Check, ChevronDown } from '@/components/ui/BrandIcons'
import { cn } from '@/lib/utils'
import { useAnimatedMount } from '@/hooks/useAnimatedMount'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectProps {
  id?: string
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  disabled?: boolean
  size?: 'sm' | 'md'
  align?: 'left' | 'right'
  className?: string
  triggerClassName?: string
  ariaLabel?: string
}

/** Custom styled dropdown select matching the application UI system. */
export const Select: FC<SelectProps> = ({
  id,
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
  size = 'sm',
  align = 'left',
  className,
  triggerClassName,
  ariaLabel,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const { shouldRender, isClosing } = useAnimatedMount(isOpen, 160)

  useEffect(() => {
    if (!isOpen) return
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const selectedOption = options.find((opt) => opt.value === value)
  const displayLabel = selectedOption?.label ?? placeholder ?? ''

  return (
    <div className={cn('relative inline-block', className)} ref={containerRef}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) setIsOpen((prev) => !prev)
        }}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={cn(
          'w-full inline-flex items-center justify-between gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer focus:outline-none',
          size === 'sm' ? 'px-3 py-1.5 text-xs font-medium' : 'px-3 py-2 text-sm font-normal',
          !disabled && 'hover:bg-zinc-50 dark:hover:bg-zinc-800/80',
          isOpen && 'border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/80',
          disabled && 'opacity-50 cursor-not-allowed bg-zinc-50 dark:bg-zinc-900/60',
          triggerClassName
        )}
      >
        <span className={cn('truncate', !selectedOption && 'text-zinc-400 dark:text-zinc-500')}>
          {displayLabel}
        </span>
        <ChevronDown
          className={cn(
            'w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 shrink-0',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {shouldRender && (
        <div
          role="listbox"
          className={cn(
            'absolute mt-1.5 min-w-full w-max max-w-xs max-h-60 overflow-y-auto rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1.5 z-40',
            align === 'right' ? 'right-0' : 'left-0',
            isClosing ? 'popover-exit' : 'popover-animate'
          )}
        >
          {options.map((option) => {
            const isSelected = option.value === value
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                disabled={option.disabled}
                aria-selected={isSelected}
                onClick={() => {
                  if (option.disabled) return
                  onChange(option.value)
                  setIsOpen(false)
                }}
                className={cn(
                  'w-full flex items-center justify-between gap-3 px-3 py-2 text-xs rounded-lg text-left transition-colors cursor-pointer',
                  option.disabled && 'opacity-40 cursor-not-allowed',
                  isSelected
                    ? 'bg-zinc-100 dark:bg-zinc-800 font-semibold text-emerald-600 dark:text-emerald-400'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
                )}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
