import { type FC } from 'react'
import { cn } from '@/lib/utils'

export interface EmenuLoaderProps {
  /** Size of the animated mark: 'xs' (28px), 'sm' (44px), 'md' (64px), 'lg' (96px), 'xl' (140px), or custom px number */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number
  /** Optional loading message or status text */
  message?: string
  /** Whether to show 'eMenu' brand text below the animated mark */
  showBrandText?: boolean
  /** Force light-mode text colors even when the document has the `dark` class */
  forceLight?: boolean
  /** Custom extra classes for outer container */
  className?: string
}

// SVG path coordinates extracted from brand mark
const LOGO_MARK_PATH =
  'M0 0 C0.66 1.32 1.32 2.64 2 4 C1.68 4.5 1.36 5 1.04 5.51 C-0.42 7.81 -1.87 10.12 -3.31 12.44 C-3.56 12.83 -3.56 12.83 -4.83 14.81 C-8.08 20.05 -10.3 25.08 -12 31 C-12.19 31.51 -12.37 32.02 -12.56 32.55 C-16.15 44.47 -11.37 58.54 -6.7 69.44 C-1.95 80 5.47 88.65 14.69 95.56 C15.13 95.9 15.57 96.23 16.02 96.58 C19.29 98.9 22.01 99.57 26 100 C28.13 97.4 30.25 94.79 32.38 92.19 C32.98 91.45 33.58 90.71 34.2 89.95 C34.78 89.24 35.36 88.53 35.96 87.79 C36.5 87.14 37.03 86.48 37.58 85.81 C38.81 84.25 39.93 82.67 41 81 C41.66 81 42.32 81 43 81 C43.14 80.7 43.14 80.7 43.85 79.2 C47.7 71.86 54.45 67.01 60.83 61.98 C62 61 62 61 63.71 59.23 C64.13 58.83 64.56 58.42 65 58 C65.66 58 66.32 58 67 58 C67.1 57.54 67.21 57.08 67.31 56.61 C68 55 68 55 69.31 54.08 C69.87 53.8 70.43 53.53 71 53.25 C73.9 51.7 76.3 49.99 78.81 47.88 C107.75 24.97 147.48 14.18 183.85 14.82 C198.99 15.26 211.69 19.03 224 28 C225.08 28.67 226.16 29.34 227.25 30 C230.02 31.83 231.92 34.1 233.92 36.73 C235 38 235 38 237 39 C237 39.99 237 40.98 237 42 C237.66 42 238.32 42 239 42 C244.74 50.87 246.06 58.61 245.25 69.13 C243.92 79.03 237.24 89.38 230 96 C205.9 117.01 176.29 128.68 145 134 C144.69 134.06 144.69 134.06 143.12 134.33 C116.88 138.89 90.42 136.67 64.22 133.26 C62 133 62 133 60 133 C59.94 133.27 59.94 133.27 59.66 134.63 C58.71 138.04 57.26 141.18 55.82 144.4 C52.33 152.46 51.53 162.38 53.75 170.89 C55.53 175.54 57.61 179.36 61 183 C64 182.34 66.65 181.36 69.46 180.11 C70.31 179.73 71.17 179.35 72.06 178.97 C72.51 178.77 72.95 178.57 73.42 178.36 C94 169.3 121.61 157.82 144.5 163.79 C149.54 165.34 154.39 167.44 159 170 C159 170.66 159 171.32 159 172 C159.59 172.27 160.19 172.53 160.8 172.81 C164.45 174.78 166.83 177.49 169 181 C170.39 185.32 170.53 189.35 168.94 193.62 C164.4 202.39 157.32 206.99 148.65 211.12 C130.8 218.4 110.27 219.76 91.3 217.33 C87.51 216.85 84.89 216.6 81.36 218.2 C79.12 219.69 77.09 221.31 75 223 C73.68 223.7 72.36 224.38 71 225 C71 225.66 71 226.32 71 227 C69.53 228.45 69.53 228.45 67.5 230.12 C64.43 232.74 61.48 235.4 58.62 238.25 C57.98 238.89 57.33 239.54 56.66 240.2 C55.24 241.74 54.09 243.22 53 245 C52.34 245 51.68 245 51 245 C50.76 245.54 50.53 246.08 50.29 246.64 C48.65 249.65 46.58 252.15 44.44 254.81 C38.93 261.82 34.37 269.24 30 277 C29.76 277.41 29.76 277.41 28.57 279.47 C21.69 292.2 17.45 306.79 15 321 C14.82 321.93 14.63 322.86 14.45 323.82 C11.82 339.92 13.92 358.64 22 373 C28.71 383.93 37.31 391.89 49.41 396.48 C56.19 398.7 62.71 399.32 69.81 399.25 C70.63 399.26 71.44 399.27 72.28 399.27 C83.62 399.24 93.7 396.8 104.25 392.88 C104.79 392.68 105.33 392.48 105.89 392.28 C115.28 388.83 124.25 384.86 133 380 C133.54 379.7 134.09 379.41 134.65 379.1 C147.99 371.81 161.14 362.45 171.56 351.34 C172.04 350.89 172.51 350.45 173 350 C173.66 350 174.32 350 175 350 C175.66 348.68 176.32 347.36 177 346 C177.66 346 178.32 346 179 346 C179.13 345.7 179.13 345.7 179.82 344.18 C181.01 341.98 182.09 340.83 183.94 339.19 C195.44 328.02 205.04 312.87 211 298 C211.32 297.24 211.64 296.47 211.97 295.68 C213.95 290.26 214.3 285.03 214.38 279.31 C214.39 278.6 214.4 277.89 214.42 277.15 C214.37 272.25 213.46 268.27 211 264 C208.05 260.95 205.07 260.45 201 260 C190.6 259.34 180.93 259.69 171 263 C169.92 263.33 168.84 263.66 167.75 264 C150.3 269.58 132.47 279.46 120.03 293.11 C119.69 293.4 119.35 293.7 119 294 C118.34 294 117.68 294 117 294 C117 294.66 117 295.32 117 296 C116.34 296 115.68 296 115 296 C115 296.66 115 297.32 115 298 C114.34 298 113.68 298 113 298 C112.75 298.57 112.49 299.13 112.23 299.72 C110.86 302.25 109.17 304.32 107.31 306.5 C98.46 317.3 91.74 329.47 91.33 343.67 C91.22 346.7 91.02 348.67 89 351 C84.76 350.76 81.36 350.27 78.13 347.38 C72.8 340.89 71.74 334.01 71.75 325.97 C72.01 311.17 79.23 298.5 88 287 C88.32 286.57 88.65 286.15 88.98 285.71 C93.28 280.08 97.8 274.84 103 270 C103.61 269.43 104.23 268.85 104.86 268.26 C124.21 250.77 150.01 237.9 176.34 236.77 C193.88 236.17 210.07 237.52 224.69 248.24 C235.19 256.58 241.44 266.18 244.55 279.32 C247.11 294.49 243.29 309.06 236.38 322.62 C235.29 324.46 234.18 326.23 233 328 C232.57 328.64 232.15 329.28 231.71 329.94 C226.33 337.96 220.78 345.66 214.14 352.68 C212.2 354.73 210.47 356.91 208.73 359.14 C204.21 364.93 199.24 369.39 193.44 373.86 C191.47 375.42 189.57 377.05 187.67 378.68 C180.76 384.57 173.51 389.91 166 395 C165.47 395.36 164.95 395.72 164.4 396.09 C155.78 401.88 146.61 406.09 137.06 410.13 C135.28 410.88 133.51 411.65 131.75 412.44 C121.41 416.98 110.59 420.35 99.56 422.75 C99.03 422.87 98.5 422.98 97.96 423.1 C89.03 424.92 80.08 425.24 71 425.25 C70.4 425.25 69.81 425.25 69.2 425.25 C59.19 425.23 49.74 424.45 40 422 C39.31 421.83 38.62 421.67 37.9 421.5 C26.82 418.78 16.97 414.51 7 409 C6.5 408.73 6.01 408.46 5.5 408.18 C-13.81 397.6 -26.27 381 -34.38 360.68 C-38.51 349.96 -39.44 338.44 -39.44 327.06 C-39.44 326.48 -39.44 325.9 -39.44 325.3 C-39.42 313.66 -37.43 303.15 -34 292 C-33.66 290.79 -33.32 289.58 -32.98 288.37 C-26.48 266.86 -12.13 247.26 2.54 230.67 C4.09 228.89 5.61 227.09 7.14 225.29 C9.18 222.91 11.23 220.72 13.62 218.69 C13.96 218.4 13.96 218.4 15.67 216.95 C16.45 216.3 17.22 215.65 18 215 C18.95 214.19 19.91 213.39 20.86 212.58 C26.8 207.58 32.82 202.71 39 198 C38.7 197.7 38.39 197.39 38.08 197.08 C37.19 196.19 36.3 195.3 35.41 194.41 C34.56 193.56 33.7 192.71 32.84 191.87 C31.54 190.6 30.27 189.3 29 188 C28.38 187.37 27.76 186.75 27.12 186.11 C17.89 176.37 12.72 164.61 11.65 151.2 C11.07 139.32 13.85 128.38 17 117 C16.27 116.73 15.55 116.45 14.8 116.17 C7.22 113.13 0.33 108.07 -6 103 C-6.48 102.63 -6.96 102.26 -7.45 101.87 C-18.71 93.07 -27.75 82.94 -34 70 C-34.29 69.42 -34.59 68.84 -34.89 68.25 C-40.23 56.97 -41.11 41.41 -38.28 29.36 C-36.48 23.17 -33.37 17.46 -30 12 C-29.34 12 -28.68 12 -28 12 C-27.87 11.7 -27.87 11.7 -27.22 10.19 C-24.4 5.14 -18.85 2.08 -13.56 0.06 C-8.89 -1.34 -4.74 -0.93 0 0 Z M138.24 58.58 C135.61 60.25 132.88 61.54 130.06 62.88 C124.31 65.65 119.31 69.12 114.26 73.02 C113.09 73.93 111.89 74.83 110.7 75.71 C105.39 79.72 100.5 84.09 95.62 88.6 C93.45 90.61 91.21 92.53 88.94 94.44 C85.63 97.31 82.64 100.4 79.69 103.62 C79.48 103.85 79.48 103.85 78.41 105.01 C75.86 107.83 73.78 110.63 72 114 C72 114.66 72 115.32 72 116 C79.62 117.87 86.88 118.36 94.69 118.31 C95.27 118.31 95.85 118.31 96.45 118.31 C113.99 118.23 131.14 115.91 148 111 C148.65 110.82 149.3 110.63 149.97 110.45 C170.83 104.54 189.66 95.37 206 81 C206 80.34 206 79.68 206 79 C206.66 79 207.32 79 208 79 C214.39 70.4 219.89 62.68 219.45 51.46 C218.88 48.37 217.95 46.9 215.58 44.9 C194.66 32.97 156.33 46.61 138.24 58.58 Z M87 54 C85.22 55.24 83.45 56.49 81.69 57.75 C81.19 58.1 80.69 58.45 80.17 58.8 C77.22 60.92 75.03 62.92 73 66 C77.1 64.6 80 62.65 83.31 59.88 C83.77 59.5 84.22 59.13 84.69 58.75 C85.8 57.84 86.9 56.92 88 56 C87.67 55.34 87.34 54.68 87 54 Z M71 66 C71 66.99 71 67.98 71 69 C71.66 68.67 72.32 68.34 73 68 C73 67.34 73 66.68 73 66 C72.34 66 71.68 66 71 66 Z M139.26 185.79 C138.9 185.88 138.9 185.88 137.05 186.39 C136.27 186.61 135.49 186.83 134.69 187.06 C133.89 187.29 133.09 187.51 132.27 187.75 C124.1 190.13 114.95 192.89 108 198 C108 198.66 108 199.32 108 200 C133.72 197.5 133.72 197.5 144 189 C145.25 187.31 145.25 187.31 146 186 C143.44 184.89 141.93 185.06 139.26 185.79 Z M11 238 C9.62 239.29 8.29 240.63 7 242 C7 242.66 7 243.32 7 244 C6.34 244 5.68 244 5 244 C3.66 245.76 2.33 247.54 1 249.31 C0.81 249.56 0.81 249.56 -0.16 250.83 C-0.52 251.31 -0.88 251.8 -1.25 252.3 C-1.42 252.52 -1.42 252.52 -2.27 253.65 C-3 255 -3 255 -3 258 C-2.34 258 -1.68 258 -1 258 C-0.48 257.2 0.04 256.41 0.57 255.59 C7.75 244.66 7.75 244.66 12 240 C11.67 239.34 11.34 238.68 11 238 Z M-4 258 C-4 261 -4 261 -4 261 Z M-6 261 C-5 263 -5 263 -5 263 Z M7 264 C8 266 8 266 8 266 Z'

export const EmenuLoader: FC<EmenuLoaderProps> = ({
  size = 'md',
  message,
  showBrandText = false,
  forceLight = false,
  className,
}) => {
  // Determine dimensions based on size prop
  const getDimensions = () => {
    if (typeof size === 'number') {
      return { width: size, height: Math.round(size * (442 / 302)) }
    }
    switch (size) {
      case 'xs':
        return { width: 22, height: 32 }
      case 'sm':
        return { width: 36, height: 52 }
      case 'md':
        return { width: 56, height: 82 }
      case 'lg':
        return { width: 88, height: 128 }
      case 'xl':
        return { width: 120, height: 176 }
      default:
        return { width: 56, height: 82 }
    }
  }

  const { width, height } = getDimensions()

  return (
    <div
      className={cn(
        'inline-flex flex-col items-center justify-center bg-transparent select-none',
        className
      )}
      role="status"
      aria-label="Loading"
    >
      <style>{`
        @keyframes emenuStrokeDraw {
          0% {
            stroke-dashoffset: 1000;
            opacity: 0.2;
          }
          15% {
            opacity: 1;
          }
          65% {
            stroke-dashoffset: 0;
            opacity: 1;
          }
          85%, 92% {
            stroke-dashoffset: 0;
            opacity: 0.95;
          }
          100% {
            stroke-dashoffset: 0;
            opacity: 0.15;
          }
        }

        @keyframes emenuGlowPulse {
          0%, 35% {
            opacity: 0;
            transform: scale(0.97);
          }
          65% {
            opacity: 0.55;
          }
          80%, 90% {
            opacity: 1;
            transform: scale(1);
          }
          100% {
            opacity: 0;
            transform: scale(0.98);
          }
        }

        @keyframes emenuPenTracer {
          0% {
            opacity: 0;
            transform: scale(0.5);
          }
          10%, 65% {
            opacity: 1;
            transform: scale(1);
          }
          75%, 100% {
            opacity: 0;
            transform: scale(0.5);
          }
        }

        @keyframes emenuTextShimmer {
          0%, 100% {
            opacity: 0.5;
          }
          50% {
            opacity: 1;
          }
        }

        .emenu-loader-stroke {
          stroke-dasharray: 1000;
          stroke-dashoffset: 1000;
          animation: emenuStrokeDraw 2.4s cubic-bezier(0.45, 0, 0.25, 1) infinite;
        }

        .emenu-loader-glow-stroke {
          stroke-dasharray: 1000;
          stroke-dashoffset: 1000;
          animation: emenuStrokeDraw 2.4s cubic-bezier(0.45, 0, 0.25, 1) infinite;
          filter: drop-shadow(0 0 6px rgba(16, 126, 97, 0.85));
        }

        .emenu-loader-fill {
          transform-origin: center;
          animation: emenuGlowPulse 2.4s cubic-bezier(0.45, 0, 0.25, 1) infinite;
        }

        .emenu-loader-text {
          animation: emenuTextShimmer 2.4s ease-in-out infinite;
        }
      `}</style>

      {/* Pure SVG Animated Mark (No background container) */}
      <div className="relative flex items-center justify-center">
        <svg
          viewBox="0 0 302 442"
          width={width}
          height={height}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible"
        >
          <defs>
            {/* Elegant vibrant emerald-to-teal gradient for stroke */}
            <linearGradient id="emenu-stroke-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#107e61" />
              <stop offset="50%" stopColor="#22ab84" />
              <stop offset="100%" stopColor="#34d399" />
            </linearGradient>

            {/* Radiant fill gradient */}
            <linearGradient id="emenu-fill-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#107e61" stopOpacity="0.95" />
              <stop offset="70%" stopColor="#16a34a" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#22c55e" stopOpacity="0.85" />
            </linearGradient>

            {/* Soft luminous bloom filter */}
            <filter id="emenu-bloom" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Group translated to match SVG asset alignment */}
          <g transform="translate(48,9)">
            {/* Luminous Fill that softly blooms as stroke finishes writing */}
            <path
              d={LOGO_MARK_PATH}
              fill="url(#emenu-fill-grad)"
              className="emenu-loader-fill"
              filter="url(#emenu-bloom)"
            />

            {/* Glowing Accent Stroke */}
            <path
              d={LOGO_MARK_PATH}
              fill="none"
              stroke="url(#emenu-stroke-grad)"
              strokeWidth={Math.max(2.5, width / 20)}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1000}
              className="emenu-loader-glow-stroke opacity-75"
            />

            {/* Crisp Foreground Writing Stroke */}
            <path
              d={LOGO_MARK_PATH}
              fill="none"
              stroke="url(#emenu-stroke-grad)"
              strokeWidth={Math.max(1.8, width / 24)}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1000}
              className="emenu-loader-stroke"
            />
          </g>
        </svg>
      </div>

      {/* Optional Brand Text (eMenu) */}
      {showBrandText && (
        <div
          className={cn(
            'mt-3 font-bold tracking-tight text-sm text-zinc-900 emenu-loader-text',
            !forceLight && 'dark:text-zinc-100'
          )}
        >
          <span className={cn('text-[#107e61]', !forceLight && 'dark:text-[#22ab84]')}>e</span>Menu
        </div>
      )}

      {/* Optional Message */}
      {message && (
        <p
          className={cn(
            'mt-2.5 text-xs font-medium text-zinc-500 emenu-loader-text',
            !forceLight && 'dark:text-zinc-400'
          )}
        >
          {message}
        </p>
      )}
    </div>
  )
}
