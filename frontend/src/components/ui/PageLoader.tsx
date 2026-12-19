import type { FC } from 'react'
import { cn } from '@/lib/utils'
import { EmenuLoader, type EmenuLoaderProps } from './EmenuLoader'

export interface PageLoaderProps {
  message?: string
  size?: EmenuLoaderProps['size']
  fullScreen?: boolean
  forceLight?: boolean
  className?: string
}

export const PageLoader: FC<PageLoaderProps> = ({
  message,
  size = 'md',
  fullScreen = false,
  forceLight = false,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-200',
        forceLight ? 'bg-white text-zinc-900' : 'bg-transparent',
        fullScreen ? 'min-h-screen w-full' : 'min-h-[50vh] flex-1',
        className
      )}
    >
      <EmenuLoader size={size} message={message} showBrandText forceLight={forceLight} />
    </div>
  )
}
