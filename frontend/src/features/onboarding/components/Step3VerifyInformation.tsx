import { type FC } from 'react'
import {
  Building2,
  Clock,
  Pencil,
} from 'lucide-react'
import { useLanguageStore } from '@/stores/useLanguageStore'
import { useOnboardingStore } from '../stores/useOnboardingStore'
import { BusinessType } from '../types/onboarding.types'
import {
  RestaurantBizIcon,
  CafeBizIcon,
  BakeryBizIcon,
  DrinkShopBizIcon,
  FoodStallBizIcon,
  BranchStoreIcon,
  BranchPhoneIcon,
  BranchLocationIcon,
  type BusinessIconProps,
} from './BusinessTypeIcons'

export const Step3VerifyInformation: FC = () => {
  const { language } = useLanguageStore()
  const isKm = language === 'km'
  const { businessProfile, branch, setStep } = useOnboardingStore()

  const typeDetails: Record<
    BusinessType,
    { icon: FC<BusinessIconProps>; titleKm: string; titleEn: string; descKm: string; descEn: string }
  > = {
    RESTAURANT: {
      icon: RestaurantBizIcon,
      titleKm: 'ភោជនីយដ្ឋាន',
      titleEn: 'Restaurant',
      descKm: 'សេវាកម្មតុពេញលេញ ម្ហូបច្រើនវគ្គ និង QR លើតុ',
      descEn: 'Full dine-in, multi-course stages & table QR',
    },
    CAFE: {
      icon: CafeBizIcon,
      titleKm: 'ហាងកាហ្វេ',
      titleEn: 'Café & Coffee',
      descKm: 'ជម្រើសទំហំកែវ កម្រិតផ្អែម/ទឹកកក និងគិតប្រាក់រហ័ស',
      descEn: 'Cup sizing, sweetness/ice mods & quick checkout',
    },
    BAKERY: {
      icon: BakeryBizIcon,
      titleKm: 'ហាងនំប៉័ង',
      titleEn: 'Bakery & Pastry',
      descKm: 'នំស្រស់ប្រចាំថ្ងៃ ស្តុកដុំ និងគិតប្រាក់បញ្ជរ',
      descEn: 'Packaged items, fresh daily batches & counter POS',
    },
    DRINK_SHOP: {
      icon: DrinkShopBizIcon,
      titleKm: 'ហាងភេសជ្ជៈ / តែគុជ',
      titleEn: 'Beverage / Tea',
      descKm: 'ជម្រើសថែម Topping (គុជ, ចាហួយ) និងចេញរហ័ស',
      descEn: 'Topping modifiers (Boba, Jelly) & fast service',
    },
    FOOD_STALL: {
      icon: FoodStallBizIcon,
      titleKm: 'តូបអាហារ / អាហាររហ័ស',
      titleEn: 'Food Stall / Fast Food',
      descKm: 'កុម្ម៉ង់រហ័សត្រឹម ១ ចុច និងទទួលម្ហូបតាមលេខកូដ',
      descEn: 'Rapid 1-tap counter ordering & buzzer pickup',
    },
  }

  const selectedType = typeDetails[businessProfile.business_type] || typeDetails.RESTAURANT
  const TypeIcon = selectedType.icon
  const storeDisplayName = businessProfile.name_en || businessProfile.name_km || (isKm ? 'គ្មានឈ្មោះ' : 'No Name')
  const branchDisplayName = branch.name_en || storeDisplayName

  const renderSummarySections = () => (
    <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
      {/* 1. Business Type */}
      <div className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
            {isKm ? '១. ប្រភេទអាជីវកម្ម' : '1. Business Type'}
          </span>
          <button
            type="button"
            onClick={() => setStep(1)}
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{isKm ? 'កែប្រែ' : 'Edit'}</span>
          </button>
        </div>

        <div className="flex items-center gap-3.5">
          <TypeIcon className="w-10 h-10 shrink-0 text-zinc-900 dark:text-zinc-100" />
          <div>
            <h4 className="font-bold text-base text-zinc-900 dark:text-zinc-100">
              {isKm ? selectedType.titleKm : selectedType.titleEn}
            </h4>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {isKm ? selectedType.descKm : selectedType.descEn}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Store Brand Profile */}
      <div className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
            {isKm ? '២. ព័ត៌មានម៉ាកយីហោ' : '2. Store Brand'}
          </span>
          <button
            type="button"
            onClick={() => setStep(2)}
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{isKm ? 'កែប្រែ' : 'Edit'}</span>
          </button>
        </div>

        <div className="flex items-center gap-3.5">
          {businessProfile.logo_url ? (
            <img
              src={businessProfile.logo_url}
              alt="Store Logo"
              className="w-11 h-11 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
            />
          ) : (
            <div className="w-11 h-11 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-400 flex items-center justify-center shrink-0 border border-zinc-200 dark:border-zinc-700">
              <Building2 className="w-5 h-5" />
            </div>
          )}
          <div className="truncate">
            <h4 className="font-bold text-base text-zinc-900 dark:text-zinc-100 truncate">
              {storeDisplayName}
            </h4>
          </div>
        </div>
      </div>

      {/* 3. First Branch Details */}
      <div className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
            {isKm ? '៣. ព័ត៌មានសាខាដំបូង' : '3. First Branch'}
          </span>
          <button
            type="button"
            onClick={() => setStep(2)}
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{isKm ? 'កែប្រែ' : 'Edit'}</span>
          </button>
        </div>

        <div className="flex flex-col gap-2.5 text-xs sm:text-sm">
          <div className="flex items-center gap-2.5">
            <BranchStoreIcon className="w-5 h-5 shrink-0 text-zinc-800 dark:text-zinc-200" />
            <span className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
              {branchDisplayName}
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-zinc-600 dark:text-zinc-400">
            <BranchPhoneIcon className="w-5 h-5 shrink-0 text-zinc-800 dark:text-zinc-200" />
            <span>{branch.phone || (isKm ? 'គ្មានលេខទូរស័ព្ទ' : 'No Phone Provided')}</span>
          </div>

          <div className="flex items-center gap-2.5 text-zinc-600 dark:text-zinc-400">
            <BranchLocationIcon className="w-5 h-5 shrink-0 text-zinc-800 dark:text-zinc-200" />
            <span className="truncate">{branch.address || (isKm ? 'គ្មានអាសយដ្ឋាន' : 'No Address Provided')}</span>
          </div>
        </div>
      </div>

      {/* 4. Operating Hours */}
      <div className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
            {isKm ? '៤. ម៉ោងបើកដំណើរការ' : '4. Operating Hours'}
          </span>
          <button
            type="button"
            onClick={() => setStep(2)}
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{isKm ? 'កែប្រែ' : 'Edit'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="text-zinc-600 dark:text-zinc-400">{isKm ? 'ម៉ោងបើក:' : 'Opening:'}</span>
            <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
              {branch.opening_time || (isKm ? 'មិនបានកំណត់' : 'Not set')}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-zinc-400 shrink-0" />
            <span className="text-zinc-600 dark:text-zinc-400">{isKm ? 'ម៉ោងបិទ:' : 'Closing:'}</span>
            <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
              {branch.closing_time || (isKm ? 'មិនបានកំណត់' : 'Not set')}
            </span>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Verification Notice */}
      <div className="space-y-1 pb-1">
        <h3 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50">
          {isKm ? 'ផ្ទៀងផ្ទាត់ព័ត៌មានអាជីវកម្មរបស់អ្នក' : 'Verify Your Business Information'}
        </h3>
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {isKm
            ? 'សូមពិនិត្យផ្ទៀងផ្ទាត់ព័ត៌មានខាងក្រោមឱ្យបានត្រឹមត្រូវ មុននឹងចុចបញ្ចប់ការរៀបចំ។ លោកអ្នកអាចកែប្រែព័ត៌មានទាំងនេះបានគ្រប់ពេលក្នុង Settings។'
            : 'Please review and verify the details below before completing setup. You can always update these anytime in your Settings.'}
        </p>
      </div>

      {/* Unified Summary Container */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 shadow-lg shadow-zinc-900/10 dark:shadow-black/30 overflow-hidden">
        {renderSummarySections()}
      </div>
    </div>
  )
}
