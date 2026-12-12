import type { FC } from 'react'
import { useLanguageStore } from '@/stores/useLanguageStore'
import { useAuthModalStore } from '@/stores/useAuthModalStore'
import heroBgImage from '@/assets/hero-workflow-panoramic.jpg'

export const HeroSection: FC = () => {
  const { language } = useLanguageStore()
  const { openRegisterModal } = useAuthModalStore()
  const isKm = language === 'km'

  return (
    <section
      id="hero"
      className="relative w-full overflow-hidden bg-white flex flex-col items-center justify-start pt-[6vh] sm:pt-[8vh] lg:pt-[11vh] xl:pt-[14vh] 2xl:pt-[16vh] pb-[36vw] sm:pb-[28vh] min-h-[calc(100vh-4rem)] min-h-[calc(100svh-4rem)] scroll-mt-16"
    >
      {/* 1. Full-Width Background Image Layer anchored cleanly to the bottom */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none select-none overflow-hidden bg-white">
        <img
          src={heroBgImage}
          alt="E-Menu Restaurant Workflow Background"
          className="w-full h-full object-contain object-bottom xl:object-cover xl:object-bottom block"
          loading="eager"
        />
        {/* Soft bottom edge blend into the page */}
        <div className="absolute inset-x-0 bottom-0 h-10 sm:h-16 bg-gradient-to-t from-white via-white/20 to-transparent pointer-events-none" />
      </div>

      {/* 1b. Kbach Khmer Top-Left & Top-Right Corner Ornaments (brand emerald tinted) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-0 left-0 w-44 sm:w-64 md:w-80 lg:w-96 xl:w-[440px] 2xl:w-[500px] mix-blend-multiply opacity-35 z-[1]"
      >
        <img
          src="/images/kbach-khmer-corner.jpg"
          alt=""
          className="w-full h-auto object-contain block contrast-125"
        />
        <div className="absolute inset-0 bg-emerald-600 mix-blend-screen pointer-events-none" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-0 right-0 w-44 sm:w-64 md:w-80 lg:w-96 xl:w-[440px] 2xl:w-[500px] scale-x-[-1] mix-blend-multiply opacity-35 z-[1]"
      >
        <img
          src="/images/kbach-khmer-corner.jpg"
          alt=""
          className="w-full h-auto object-contain block contrast-125"
        />
        <div className="absolute inset-0 bg-emerald-600 mix-blend-screen pointer-events-none" />
      </div>

      {/* 2. Text & CTA Buttons Layer Rendered DIRECTLY ON TOP of the Background Image */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-[5%] sm:px-[6%] lg:px-[8%] text-center space-y-4 sm:space-y-6">
        {/* Main Headline (strictly 2 rows) */}
        <h1 className="hero-fade-up text-[clamp(1.2rem,4.5vw,3.5rem)] font-extrabold tracking-tight text-zinc-950 leading-[1.25] sm:leading-[1.18] drop-shadow-sm">
          {isKm ? (
            <>
              <span className="block whitespace-nowrap">ប្រព័ន្ធគ្រប់គ្រងភោជនីយដ្ឋាន និង</span>
              <span className="block whitespace-nowrap mt-1 sm:mt-2">មីនុយ QR ទំនើប</span>
            </>
          ) : (
            <>
              <span className="block whitespace-nowrap">Smart Restaurant OS &</span>
              <span className="block whitespace-nowrap mt-1 sm:mt-2">Modern QR Digital Menu</span>
            </>
          )}
        </h1>

        {/* CTA Buttons Matching Reference Image */}
        <div className="hero-fade-up-delay pt-2 flex flex-wrap items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={openRegisterModal}
            className="inline-flex items-center justify-center px-7 py-3 rounded-full text-sm sm:text-base font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 shadow-md shadow-emerald-600/25 hover:shadow-lg hover:shadow-emerald-600/35 transition-all transform hover:-translate-y-0.5 cursor-pointer"
          >
            {isKm ? 'សាកល្បងឥតគិតថ្លៃ' : 'Start Free Trial'}
          </button>
          <a
            href="#demo-signup"
            onClick={(e) => {
              e.preventDefault()
              const el = document.getElementById('demo-signup')
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'start' })
                window.history.pushState(null, '', '#demo-signup')
              }
            }}
            className="inline-flex items-center justify-center px-7 py-3 rounded-full text-sm sm:text-base font-semibold text-zinc-800 bg-white/95 backdrop-blur-sm border border-zinc-300/90 hover:bg-white shadow-sm transition-all transform hover:-translate-y-0.5 cursor-pointer"
          >
            {isKm ? 'ទស្សនា Demo' : 'Book Demo'}
          </a>
        </div>
      </div>
    </section>
  )
}
