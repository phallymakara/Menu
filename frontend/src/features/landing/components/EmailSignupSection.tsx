import { useState, type FC, type FormEvent } from 'react'
import { Mail } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { RevealOnScroll } from '@/components/ui/RevealOnScroll'
import { useLanguageStore } from '@/stores/useLanguageStore'

export const EmailSignupSection: FC = () => {
  const { t, language } = useLanguageStore()
  const [email, setEmail] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (email) {
      setIsSubmitted(true)
    }
  }

  return (
    <section id="demo-signup" className="py-6 sm:py-8 text-center space-y-5 scroll-mt-20">
      <RevealOnScroll className="max-w-2xl mx-auto space-y-4">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950">
          {language === 'km'
            ? 'ត្រៀមខ្លួនជាស្រេចក្នុងការផ្លាស់ប្តូរភោជនីយដ្ឋានរបស់អ្នកហើយឬនៅ?'
            : 'Ready to modernize your restaurant operations?'}
        </h2>
      </RevealOnScroll>

      <RevealOnScroll delay={100} className="max-w-2xl mx-auto w-full px-2">
        {isSubmitted ? (
          <p className="text-emerald-600 text-base font-semibold py-3 leading-relaxed">
            {language === 'km'
              ? 'សូមអរគុណ! យើងខ្ញុំបានទទួលព័ត៌មានរបស់លោកអ្នករួចរាល់។ ក្រុមការងារនឹងទាក់ទងមកក្នុងពេលឆាប់ៗ។'
              : 'Thank you! We received your request. Our team will reach out shortly.'}
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex items-center w-full rounded-full border border-zinc-200/90 bg-white p-1.5 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.12),0_4px_12px_-4px_rgba(0,0,0,0.06)] focus-within:border-emerald-500/80 focus-within:ring-4 focus-within:ring-emerald-500/10 focus-within:shadow-[0_16px_40px_-8px_rgba(5,150,105,0.18),0_6px_16px_-4px_rgba(0,0,0,0.08)] transition-all"
          >
            <Mail className="w-5 h-5 text-zinc-400 ml-3.5 shrink-0 pointer-events-none" />
            <input
              type="text"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('enterEmail')}
              className="flex-1 min-w-0 bg-transparent border-0 !shadow-none pl-3 pr-3 py-2 text-zinc-900 placeholder:text-zinc-400 text-sm sm:text-base outline-none"
            />
            <Button
              type="submit"
              variant="primary"
              className="h-10 sm:h-11 px-5 sm:px-6 rounded-full text-sm sm:text-base font-semibold shrink-0 shadow-sm whitespace-nowrap"
            >
              {language === 'km' ? 'ផ្ញើព័ត៌មាន' : 'Submit'}
            </Button>
          </form>
        )}
      </RevealOnScroll>
    </section>
  )
}
