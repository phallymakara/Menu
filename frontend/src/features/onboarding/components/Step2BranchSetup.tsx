import { useRef, type FC } from 'react'
import { Camera } from '@/components/ui/BrandIcons'
import { useLanguageStore } from '@/stores/useLanguageStore'
import { useOnboardingStore } from '../stores/useOnboardingStore'

export const Step2BranchSetup: FC = () => {
  const { language } = useLanguageStore()
  const {
    businessProfile,
    updateBusinessProfile,
    branch,
    updateBranch,
    step2Errors,
    clearStep2Error,
  } = useOnboardingStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        updateBusinessProfile({ logo_url: event.target?.result as string })
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-150">
      {/* 1. Brand Identity & Logo */}
      <div className="space-y-4">
        <label className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 block text-center sm:text-left">
          {language === 'km' ? '១. ព័ត៌មានម៉ាកយីហោ និងឡូហ្គោហាង' : '1. Store Brand & Logo'}
        </label>

        {/* Centered Clickable Circle Logo */}
        <div className="flex flex-col items-center justify-center py-2 space-y-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleLogoUpload}
            accept="image/*"
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Upload store logo"
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 border-dashed border-zinc-300 dark:border-zinc-700 hover:border-emerald-600 dark:hover:border-emerald-500 bg-zinc-50 dark:bg-zinc-900/60 flex flex-col items-center justify-center relative overflow-hidden transition-all group cursor-pointer focus:outline-none shadow-none"
          >
            {businessProfile.logo_url ? (
              <>
                <img
                  src={businessProfile.logo_url}
                  alt="Store Logo"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[11px] font-semibold">
                  <Camera className="w-5 h-5 mb-0.5" />
                  <span>{language === 'km' ? 'ប្តូររូបភាព' : 'Change'}</span>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center text-zinc-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                <Camera className="w-7 h-7 mb-1" />
                <span className="text-[11px] font-semibold">
                  {language === 'km' ? 'បញ្ចូលឡូហ្គោ' : 'Upload Logo'}
                </span>
              </div>
            )}
          </button>

          <p className="text-xs text-zinc-500 dark:text-zinc-400 text-center">
            {language === 'km' ? 'PNG, JPG, WEBP' : 'PNG, JPG, WEBP'}
          </p>
        </div>

        {/* Row 2: Store Name (single field synced to both name_en and name_km) */}
        <div className="pt-1">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 block">
              {language === 'km' ? 'ឈ្មោះហាង / អាជីវកម្ម' : 'Store Name'} *
            </label>
            <input
              type="text"
              required
              value={businessProfile.name_en}
              onChange={(e) => {
                const val = e.target.value
                updateBusinessProfile({ name_en: val, name_km: val })
                const autoCode = val.trim().slice(0, 3).toUpperCase() + '-01'
                updateBranch({ name_en: val, name_km: val, branch_code: autoCode || 'MAIN-01' })
                if (step2Errors.name_en) clearStep2Error('name_en')
                if (step2Errors.name_km) clearStep2Error('name_km')
              }}
              placeholder={language === 'km' ? 'បញ្ចូលឈ្មោះសាខា ឬហាង' : 'Enter branch or store name'}
              className={`w-full px-5 py-3 rounded-full border ${
                step2Errors.name_en
                  ? 'border-red-500 focus:border-red-500'
                  : 'border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-zinc-300'
              } bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 text-base outline-none shadow-none transition-colors`}
            />
            {step2Errors.name_en && (
              <p className="text-xs text-red-500 mt-1 pl-3 font-medium">
                {step2Errors.name_en}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 2. Contact & Location */}
      <div className="space-y-4 pt-2">
        <label className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 block">
          {language === 'km' ? '២. ព័ត៌មានទំនាក់ទំនង និងទីតាំង' : '2. Contact & Location'}
        </label>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 block">
              {language === 'km' ? 'លេខទូរស័ព្ទទំនាក់ទំនង' : 'Store Contact Phone'} *
            </label>
            <input
              type="text"
              required
              value={branch.phone}
              onChange={(e) => {
                updateBranch({ phone: e.target.value })
                if (step2Errors.branch_phone) clearStep2Error('branch_phone')
              }}
              placeholder={language === 'km' ? 'បញ្ចូលលេខទូរស័ព្ទទំនាក់ទំនង' : 'Enter contact phone number'}
              className={`w-full px-5 py-3 rounded-full border ${
                step2Errors.branch_phone
                  ? 'border-red-500 focus:border-red-500'
                  : 'border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-zinc-300'
              } bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 text-base outline-none shadow-none transition-colors`}
            />
            {step2Errors.branch_phone && (
              <p className="text-xs text-red-500 mt-1 pl-3 font-medium">
                {step2Errors.branch_phone}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 block">
              {language === 'km' ? 'អាសយដ្ឋានទីតាំង' : 'Physical Store Address'} *
            </label>
            <input
              type="text"
              required
              value={branch.address}
              onChange={(e) => {
                updateBranch({ address: e.target.value })
                if (step2Errors.branch_address) clearStep2Error('branch_address')
              }}
              placeholder={language === 'km' ? 'បញ្ចូលអាសយដ្ឋានទីតាំងហាង' : 'Enter branch address'}
              className={`w-full px-5 py-3 rounded-full border ${
                step2Errors.branch_address
                  ? 'border-red-500 focus:border-red-500'
                  : 'border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-zinc-300'
              } bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 text-base outline-none shadow-none transition-colors`}
            />
            {step2Errors.branch_address && (
              <p className="text-xs text-red-500 mt-1 pl-3 font-medium">
                {step2Errors.branch_address}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 3. Operating Hours */}
      <div className="space-y-4 pt-2">
        <label className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 block">
          {language === 'km' ? '៣. ម៉ោងបើកដំណើរការ (Operating Hours)' : '3. Operating Hours'}
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 block">
              {language === 'km' ? 'ម៉ោងបើក (Opening Time)' : 'Opening Time'} *
            </label>
            <input
              type="time"
              required
              value={branch.opening_time}
              onChange={(e) => {
                updateBranch({ opening_time: e.target.value })
                if (step2Errors.opening_time) clearStep2Error('opening_time')
              }}
              className={`w-full px-5 py-3 rounded-full border ${
                step2Errors.opening_time
                  ? 'border-red-500 focus:border-red-500'
                  : 'border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-zinc-300'
              } bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 text-base outline-none shadow-none transition-colors`}
            />
            {step2Errors.opening_time && (
              <p className="text-xs text-red-500 mt-1 pl-3 font-medium">
                {step2Errors.opening_time}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 block">
              {language === 'km' ? 'ម៉ោងបិទ (Closing Time)' : 'Closing Time'} *
            </label>
            <input
              type="time"
              required
              value={branch.closing_time}
              onChange={(e) => {
                updateBranch({ closing_time: e.target.value })
                if (step2Errors.closing_time) clearStep2Error('closing_time')
              }}
              className={`w-full px-5 py-3 rounded-full border ${
                step2Errors.closing_time
                  ? 'border-red-500 focus:border-red-500'
                  : 'border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-zinc-300'
              } bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 text-base outline-none shadow-none transition-colors`}
            />
            {step2Errors.closing_time && (
              <p className="text-xs text-red-500 mt-1 pl-3 font-medium">
                {step2Errors.closing_time}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
