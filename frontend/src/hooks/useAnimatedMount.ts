import { useEffect, useState } from 'react'

/**
 * Delays unmounting an overlay (modal, drawer, popover) until its closing
 * animation finishes, so both open and close transitions play smoothly.
 */
export function useAnimatedMount(isOpen: boolean, exitDurationMs = 200) {
  const [shouldRender, setShouldRender] = useState(isOpen)
  const [isClosing, setIsClosing] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true)
      setIsClosing(false)
      return
    }

    if (!shouldRender) return

    setIsClosing(true)
    const timer = window.setTimeout(() => {
      setShouldRender(false)
      setIsClosing(false)
    }, exitDurationMs)

    return () => window.clearTimeout(timer)
  }, [isOpen, shouldRender, exitDurationMs])

  return { shouldRender, isClosing }
}
