import { useState, useRef, useEffect, type FC } from 'react'
import { Check } from '@/components/ui/BrandIcons'
import { useLanguageStore } from '@/stores/useLanguageStore'
import { cn } from '@/lib/utils'
import { useAnimatedMount } from '@/hooks/useAnimatedMount'

export interface LanguageSwitcherProps {
  className?: string
}

const CambodiaFlagIcon: FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={cn('rounded-[3px] shadow-xs ring-1 ring-black/10 shrink-0', className)}
  >
    <rect width="24" height="16" fill="#032EA1" />
    <rect y="4" width="24" height="8" fill="#E00025" />
    {/* Minimal Angkor Wat silhouette */}
    <path
      d="M7.5 11.2H16.5V10.3H15.6V8.6H14.5V7.5L13.9 6.6L13.3 7.5V8.6H12.6V6.8L12 5.4L11.4 6.8V8.6H10.7V7.5L10.1 6.6L9.5 7.5V8.6H8.4V10.3H7.5V11.2Z"
      fill="#FFFFFF"
    />
  </svg>
)

const EnglishFlagIcon: FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={cn('rounded-[3px] shadow-xs ring-1 ring-black/10 shrink-0', className)}
  >
    <clipPath id="uk-flag-clip">
      <rect width="24" height="16" rx="2" />
    </clipPath>
    <g clipPath="url(#uk-flag-clip)">
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3.2" />
      <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.6" />
      <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="5" />
      <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="2.8" />
    </g>
  </svg>
)

export const LanguageSwitcher: FC<LanguageSwitcherProps> = ({ className }) => {
  const { language, setLanguage } = useLanguageStore()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const { shouldRender, isClosing } = useAnimatedMount(isOpen, 160)

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={cn('relative inline-block', className)} ref={dropdownRef}>
      {/* Flag Icon Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Select Language"
        className={cn(
          'min-w-[82px] justify-center px-2.5 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 transition-colors flex items-center gap-2 text-base sm:text-lg font-semibold cursor-pointer',
          isOpen && 'bg-zinc-100 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100'
        )}
      >
        {language === 'km' ? (
          <CambodiaFlagIcon className="w-6 h-4" />
        ) : (
          <EnglishFlagIcon className="w-6 h-4" />
        )}
        <span className="text-base sm:text-lg font-bold uppercase font-mono">{language}</span>
      </button>

      {/* Popover Options */}
      {shouldRender && (
        <div
          className={cn(
            'absolute right-0 mt-2 w-48 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-2 z-50',
            isClosing ? 'popover-exit' : 'popover-animate'
          )}
        >
          <button
            type="button"
            onClick={() => {
              setLanguage('km')
              setIsOpen(false)
            }}
            className={cn(
              'w-full flex items-center justify-between px-3.5 py-2.5 text-base rounded-lg text-left transition-colors cursor-pointer',
              language === 'km'
                ? 'bg-zinc-100 dark:bg-zinc-800 font-bold text-emerald-600 dark:text-emerald-400'
                : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
            )}
          >
            <span className="flex items-center gap-2.5">
              <CambodiaFlagIcon className="w-5 h-3.5" />
              <span>ភាសាខ្មែរ</span>
            </span>
            {language === 'km' && <Check className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setLanguage('en')
              setIsOpen(false)
            }}
            className={cn(
              'w-full flex items-center justify-between px-3.5 py-2.5 text-base rounded-lg text-left transition-colors cursor-pointer',
              language === 'en'
                ? 'bg-zinc-100 dark:bg-zinc-800 font-bold text-emerald-600 dark:text-emerald-400'
                : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
            )}
          >
            <span className="flex items-center gap-2.5">
              <EnglishFlagIcon className="w-5 h-3.5" />
              <span>English</span>
            </span>
            {language === 'en' && <Check className="w-5 h-5" />}
          </button>
        </div>
      )}
    </div>
  )
}
