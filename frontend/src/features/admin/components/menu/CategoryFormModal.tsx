import { useState, type Dispatch, type FC, type FormEvent, type SetStateAction } from 'react'
import { Loader2, Trash2, X } from '@/components/ui/BrandIcons'
import { useLanguageStore } from '@/stores/useLanguageStore'
import { Button } from '@/components/ui/Button'
import type { CategoryFormState } from '../../utils/menuMapping'
import { getAnchoredModalStyle, type AnchorRect } from '../staff/StaffMemberDetailModal'

interface CategoryFormModalProps {
  isEditing: boolean
  form: CategoryFormState
  setForm: Dispatch<SetStateAction<CategoryFormState>>
  isSubmitting: boolean
  anchorRect?: AnchorRect | null
  onSubmit: (e: FormEvent) => void
  onDelete: () => void
  onClose: () => void
}

export const CategoryFormModal: FC<CategoryFormModalProps> = ({
  isEditing,
  form,
  setForm,
  isSubmitting,
  anchorRect = null,
  onSubmit,
  onDelete,
  onClose,
}) => {
  const { language } = useLanguageStore()
  const anchoredStyle = getAnchoredModalStyle(anchorRect, 420)
  const [initialSnapshot] = useState(() =>
    JSON.stringify({ name_en: form.name_en.trim(), name_km: form.name_km.trim() })
  )
  const isDirty =
    !isEditing ||
    JSON.stringify({ name_en: form.name_en.trim(), name_km: form.name_km.trim() }) !== initialSnapshot

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div
        className={`fixed inset-0 transition-opacity ${
          anchoredStyle ? 'bg-black/15' : 'bg-black/50 backdrop-blur-sm modal-backdrop-animate'
        }`}
        onClick={() => onClose()}
      />
      <div
        style={anchoredStyle}
        className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 space-y-3.5 shadow-2xl shadow-zinc-900/15 dark:shadow-black/50 modal-dialog-animate z-10"
      >
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
          <h3 className="font-bold text-lg text-zinc-950 dark:text-zinc-50">
            {isEditing
              ? language === 'km'
                ? 'កែសម្រួលប្រភេទ'
                : 'Edit Category'
              : language === 'km'
                ? 'បង្កើតប្រភេទថ្មី'
                : 'Create New Category'}
          </h3>
          <button
            type="button"
            onClick={() => onClose()}
            aria-label="Close"
            className="p-2 rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block px-1">
              {language === 'km' ? 'ឈ្មោះប្រភេទ (English)' : 'Category Name (English)'} *
            </label>
            <input
              type="text"
              required
              value={form.name_en}
              onChange={(e) => setForm({ ...form, name_en: e.target.value })}
              placeholder={language === 'km' ? 'បញ្ចូលឈ្មោះប្រភេទជាភាសាអង់គ្លេស' : 'Enter category name in English'}
              className="w-full h-10 px-4 rounded-2xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none focus:border-zinc-900 dark:focus:border-zinc-300 transition-colors leading-normal"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block px-1">
              {language === 'km' ? 'ឈ្មោះប្រភេទ (ខ្មែរ)' : 'Category Name (Khmer)'}
            </label>
            <input
              type="text"
              value={form.name_km}
              onChange={(e) => setForm({ ...form, name_km: e.target.value })}
              placeholder={language === 'km' ? 'បញ្ចូលឈ្មោះប្រភេទជាភាសាខ្មែរ' : 'Enter category name in Khmer'}
              className="w-full h-10 px-4 rounded-2xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none focus:border-zinc-900 dark:focus:border-zinc-300 transition-colors leading-normal"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800">
            {isEditing ? (
              <button
                type="button"
                onClick={onDelete}
                className="text-xs sm:text-sm font-medium text-red-600 hover:text-red-700 hover:underline flex items-center gap-1.5 py-1"
              >
                <Trash2 className="w-4 h-4" />
                <span>{language === 'km' ? 'លុបប្រភេទ' : 'Delete'}</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onClose()}
                className="h-9 px-4 text-xs sm:text-sm font-medium rounded-full"
              >
                {language === 'km' ? 'បោះបង់' : 'Cancel'}
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isSubmitting || !isDirty}
                className="h-9 px-5 text-xs sm:text-sm font-medium rounded-full bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isEditing ? (
                  language === 'km' ? 'កែប្រែ' : 'Update'
                ) : (
                  language === 'km' ? 'រក្សាទុក' : 'Save Category'
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
