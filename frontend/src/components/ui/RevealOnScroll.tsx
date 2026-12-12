import { useEffect, useRef, useState, type FC, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface RevealOnScrollProps {
  children: ReactNode
  className?: string
  /** Optional stagger delay in milliseconds. */
  delay?: number
  /** Entrance direction (default: 'up'). */
  direction?: 'up' | 'left' | 'right' | 'zoom' | 'fade'
}

/**
 * Smoothly reveals content when it enters the viewport using IntersectionObserver.
 * Triggers once per mount and respects prefers-reduced-motion.
 */
export const RevealOnScroll: FC<RevealOnScrollProps> = ({
  children,
  className,
  delay = 0,
  direction = 'up',
}) => {
  const ref = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window === 'undefined') return true
    if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return true
    }
    if (typeof IntersectionObserver === 'undefined') return true
    return false
  })

  useEffect(() => {
    if (isVisible) return
    const node = ref.current
    if (!node) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true)
            observer.disconnect()
            break
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -28px 0px' }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [isVisible])

  const hiddenByDirection: Record<NonNullable<RevealOnScrollProps['direction']>, string> = {
    up: 'opacity-0 translate-y-12 scale-[0.96] blur-[2px]',
    left: 'opacity-0 -translate-x-10 scale-[0.98] blur-[2px]',
    right: 'opacity-0 translate-x-10 scale-[0.98] blur-[2px]',
    zoom: 'opacity-0 scale-90 blur-[2px]',
    fade: 'opacity-0',
  }

  return (
    <div
      ref={ref}
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
      className={cn(
        'transition-all duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,opacity,filter] motion-reduce:transition-none motion-reduce:transform-none motion-reduce:blur-none',
        isVisible
          ? 'opacity-100 translate-y-0 translate-x-0 scale-100 blur-0'
          : hiddenByDirection[direction],
        className
      )}
    >
      {children}
    </div>
  )
}
