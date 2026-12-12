import { type FC } from 'react'
import { useLanguageStore } from '@/stores/useLanguageStore'
import { RevealOnScroll } from '@/components/ui/RevealOnScroll'
import {
  QrMenuIcon,
  PosOrderingIcon,
  KdsDisplayIcon,
  BranchAdminIcon,
  KhqrPaymentIcon,
  HqFranchiseIcon,
  InventoryIcon,
  CustomerCrmIcon,
  AnalyticsIcon,
} from './FeatureIcons'

export const FeatureGrid: FC = () => {
  const { language } = useLanguageStore()

  const coreFeatures = [
    {
      icon: QrMenuIcon,
      title_en: 'Digital QR Menu',
      title_km: 'មីនុយឌីជីថល QR',
      desc_en: 'Bilingual Khmer & English catalog with size variants, modifier option groups, and dietary tags.',
      desc_km: 'មីនុយពីរសភា ខ្មែរ-អង់គ្លេស កំណត់ទំហំ ជម្រើសបន្ថែម និងសម្គាល់អាហារបួស/ហិរ។',
    },
    {
      icon: PosOrderingIcon,
      title_en: 'Live POS & Ordering',
      title_km: 'ផ្ទាំងប្រតិបត្តិ POS & បញ្ជាទិញ',
      desc_en: 'Fast, intuitive POS interface for floor staff to manage tables, courses, and bills seamlessly.',
      desc_km: 'ផ្ទាំងគ្រប់គ្រងការកុម្ម៉ង់ផ្ទាល់ រហ័ស និងងាយស្រួលប្រើសម្រាប់បុគ្គលិកគ្រប់ផ្នែក។',
    },
    {
      icon: KdsDisplayIcon,
      title_en: 'Kitchen Display (KDS)',
      title_km: 'ផ្ទាំងផ្ទះបាយ KDS',
      desc_en: 'Multi-station kitchen routing with real-time SLA timers and ticket priority tracking.',
      desc_km: 'បែងចែកតាមផ្នែកចង្ក្រាន នាឡិកាកំណត់ពេល និងគ្រប់គ្រងលំដាប់ចេញម្ហូបទាន់ពេល។',
    },
    {
      icon: BranchAdminIcon,
      title_en: 'Branch Admin',
      title_km: 'Branch Admin',
      desc_en: 'Staff shifts, role-based permissions, and localized daily branch sales reports.',
      desc_km: 'គ្រប់គ្រងការងារបុគ្គលិក កំណត់សិទ្ធិ និងរបាយការណ៍លក់ប្រចាំថ្ងៃរបស់សាខា។',
    },
    {
      icon: KhqrPaymentIcon,
      title_en: 'Instant KHQR & Banking',
      title_km: 'ទូទាត់រហ័ស KHQR & ធនាគារ',
      desc_en: 'Dynamic EMVCo KHQR payments supporting all Cambodian mobile banking apps with instant alerts.',
      desc_km: 'បង្កើត KHQR ឌីជីថលស្វ័យប្រវត្តិ គាំទ្រគ្រប់ធនាគារ និងជូនដំណឹងទូទាត់ភ្លាមៗ។',
    },
    {
      icon: HqFranchiseIcon,
      title_en: 'HQ Franchise Management',
      title_km: 'គ្រប់គ្រងបញ្ជីទំនិញ HQ',
      desc_en: 'Centralized multi-outlet catalog, cross-branch transfers, and franchise consolidated analytics.',
      desc_km: 'គ្រប់គ្រងមុខម្ហូបកណ្តាល ផ្ទេរស្តុកទំនិញរវាងសាខា និងរបាយការណ៍រួមទូទាំងប្រព័ន្ធ។',
    },
    {
      icon: InventoryIcon,
      title_en: 'Inventory',
      title_km: 'Inventory',
      desc_en: 'Automated ingredient depletion based on recipes, low-stock alerts, and waste control.',
      desc_km: 'តាមដានស្តុកទំនិញ កាត់ស្តុកគ្រឿងផ្សំស្វ័យប្រវត្តិតាមរូបមន្ត និងការពារការបាត់បង់។',
    },
    {
      icon: CustomerCrmIcon,
      title_en: 'Customer CRM',
      title_km: 'Customer CRM',
      desc_en: 'Customer profiles, loyalty rewards points, visit frequency, and promotional campaigns.',
      desc_km: 'ប្រព័ន្ធគ្រប់គ្រងអតិថិជន សន្សំពិន្ទុ ប្រវត្តិការកុម្ម៉ង់ និងការផ្ញើប្រូម៉ូសិនពិសេស។',
    },
    {
      icon: AnalyticsIcon,
      title_en: 'Analytics',
      title_km: 'Analytics',
      desc_en: 'In-depth revenue analytics, profit margins, peak sales hours, and best-selling menu items.',
      desc_km: 'របាយការណ៍ចំណូលចំណាយ ប្រាក់ចំណេញ មុខម្ហូបលក់ដាច់បំផុត និងទិន្នន័យអាជីវកម្មស៊ីជម្រៅ។',
    },
  ]

  return (
    <section
      id="features"
      className="relative w-full py-10 sm:py-14 overflow-hidden scroll-mt-20"
      style={{
        backgroundImage: `url('/images/features-bg.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Soft overlay to ensure great text contrast */}
      <div className="absolute inset-0 bg-white/75 backdrop-blur-[1px] pointer-events-none z-0" />

      {/* Centered Section Content */}
      <div className="relative z-10 w-full max-w-[1680px] mx-auto px-[5%] sm:px-[6%] lg:px-[8%] 2xl:px-[10%] space-y-6 sm:space-y-8">
        {/* Header */}
        <RevealOnScroll className="text-center max-w-3xl mx-auto space-y-3 px-4">
          <div className="text-xs sm:text-sm font-extrabold text-emerald-600 uppercase tracking-widest font-mono">
            CORE FEATURES
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-zinc-950">
            {language === 'km' ? 'មុខងារសំខាន់ៗដែលភោជនីយដ្ឋានត្រូវការ' : 'Core Features Your Restaurant Needs'}
          </h2>
          <p className="text-base sm:text-lg text-zinc-600 leading-relaxed font-normal">
            {language === 'km'
              ? 'ប្រព័ន្ធប្រតិបត្តិការពេញលេញ សម្រាប់ភោជនីយដ្ឋាន ហាងកាហ្វេ និង F&B សម័យទំនើប។'
              : 'A complete end-to-end hospitality operating system tailored for Cambodian businesses.'}
          </p>
        </RevealOnScroll>

        {/* 3x3 Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 xl:gap-6">
          {coreFeatures.map((f, i) => {
            const Icon = f.icon
            return (
              <RevealOnScroll key={i} delay={(i % 3) * 80} className="h-full">
                <div
                  className="group feature-card-wrap h-full shadow-[0_12px_32px_-8px_rgba(0,0,0,0.08),0_4px_12px_-4px_rgba(0,0,0,0.04)] hover:shadow-[0_22px_48px_-12px_rgba(5,150,105,0.2),0_8px_20px_-6px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="relative z-10 h-full w-full p-7 sm:p-8 rounded-[22px] bg-white/95 backdrop-blur-md flex flex-col justify-start space-y-4 min-h-[210px] sm:min-h-[225px]">
                    <Icon className="w-10 h-10 shrink-0 transition-transform duration-300 group-hover:scale-110" />
                    <div className="space-y-2">
                      <h3 className="text-xl sm:text-2xl font-black text-zinc-900 group-hover:text-emerald-800 leading-snug transition-colors duration-300">
                        {language === 'km' ? f.title_km : f.title_en}
                      </h3>
                      <p className="text-base sm:text-lg text-zinc-600 leading-relaxed font-normal">
                        {language === 'km' ? f.desc_km : f.desc_en}
                      </p>
                    </div>
                  </div>
                </div>
              </RevealOnScroll>
            )
          })}
        </div>
      </div>
    </section>
  )
}
