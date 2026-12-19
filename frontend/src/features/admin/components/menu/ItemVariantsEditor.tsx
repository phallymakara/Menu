import { useState, type FC } from 'react'
import { Plus, Trash2, Layers, Loader2, Pencil, Check } from '@/components/ui/BrandIcons'
import { useLanguageStore } from '@/stores/useLanguageStore'
import {
  useItemVariants,
  useCreateItemVariant,
  useBatchCreateItemVariants,
  useUpdateItemVariant,
  useDeleteItemVariant,
} from '../../hooks/useItemVariantQueries'

interface ItemVariantsEditorProps {
  businessId: string | null
  itemId: string | null
}

const EMPTY_VARIANT_DRAFT = {
  variant_group: 'Size',
  name_en: '',
  name_km: '',
  price_adjustment: 0,
  is_default: false,
}

export const ItemVariantsEditor: FC<ItemVariantsEditorProps> = ({ businessId, itemId }) => {
  const { language } = useLanguageStore()
  const isKm = language === 'km'

  const [isAdding, setIsAdding] = useState(false)
  const [draft, setDraft] = useState(EMPTY_VARIANT_DRAFT)
  const [editingVariantId, setEditingVariantId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState(EMPTY_VARIANT_DRAFT)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const { data: variants = [], isLoading } = useItemVariants(businessId, itemId, {
    enabled: !!businessId && !!itemId,
  })

  const createVariantMutation = useCreateItemVariant(businessId, itemId)
  const batchCreateMutation = useBatchCreateItemVariants(businessId, itemId)
  const updateVariantMutation = useUpdateItemVariant(businessId, itemId)
  const deleteVariantMutation = useDeleteItemVariant(businessId, itemId)

  if (!itemId) {
    return (
      <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800">
        <p className="text-xs text-zinc-400 italic">
          {isKm
            ? 'រក្សាទុកមុខម្ហូបជាមុនសិន ទើបអាចកំណត់ទំហំ ឬជម្រើសបាន។'
            : 'Save this item first to manage sizes and portion variants.'}
        </p>
      </div>
    )
  }

  const handleSaveVariant = async () => {
    const nameEn = draft.name_en.trim()
    const nameKm = draft.name_km.trim()
    if (!nameEn) {
      setErrorMsg(isKm ? 'សូមបញ្ចូលឈ្មោះទំហំមុខម្ហូប' : 'Please enter variant name.')
      return
    }

    setErrorMsg(null)
    try {
      await createVariantMutation.mutateAsync({
        variant_group: draft.variant_group || 'Size',
        name_en: nameEn,
        name_km: nameKm || undefined,
        price_adjustment: draft.price_adjustment,
        is_default: draft.is_default,
        is_active: true,
        display_order: variants.length,
      })
      setDraft(EMPTY_VARIANT_DRAFT)
      setIsAdding(false)
    } catch {
      setErrorMsg(
        isKm
          ? 'មិនអាចរក្សាទុកទំហំមុខម្ហូបបានទេ។ សូមព្យាយាមម្តងទៀត។'
          : 'Could not save variant. Please try again.'
      )
    }
  }

  const handleAddPresetSizes = async (preset: 'regular_large' | 'sml' | 'hot_iced') => {
    setErrorMsg(null)
    const variantsPayload =
      preset === 'sml'
        ? [
            { variant_group: 'Size', name_en: 'S', name_km: 'តូច (S)', price_adjustment: 0, is_default: true, is_active: true, display_order: 0 },
            { variant_group: 'Size', name_en: 'M', name_km: 'កណ្តាល (M)', price_adjustment: 0.5, is_default: false, is_active: true, display_order: 1 },
            { variant_group: 'Size', name_en: 'L', name_km: 'ធំ (L)', price_adjustment: 1.0, is_default: false, is_active: true, display_order: 2 },
          ]
        : preset === 'hot_iced'
          ? [
              { variant_group: 'Temperature', name_en: 'Hot', name_km: 'ក្តៅ', price_adjustment: 0, is_default: true, is_active: true, display_order: 0 },
              { variant_group: 'Temperature', name_en: 'Iced', name_km: 'ទឹកកក', price_adjustment: 0.25, is_default: false, is_active: true, display_order: 1 },
            ]
          : [
              { variant_group: 'Size', name_en: 'Regular', name_km: 'ធម្មតា', price_adjustment: 0, is_default: true, is_active: true, display_order: 0 },
              { variant_group: 'Size', name_en: 'Large', name_km: 'ធំ', price_adjustment: 0.75, is_default: false, is_active: true, display_order: 1 },
            ]
    try {
      await batchCreateMutation.mutateAsync({ variants: variantsPayload })
    } catch {
      setErrorMsg(
        isKm
          ? 'មិនអាចបង្កើតទំហំស្តង់ដារបានទេ។ សូមព្យាយាមម្តងទៀត។'
          : 'Could not create standard sizes. Please try again.'
      )
    }
  }

  const handleStartEdit = (v: (typeof variants)[0]) => {
    setIsAdding(false)
    setEditingVariantId(v.id)
    setEditDraft({
      variant_group: v.variant_group,
      name_en: v.name_en,
      name_km: v.name_km || '',
      price_adjustment: Number(v.price_adjustment),
      is_default: v.is_default,
    })
    setErrorMsg(null)
  }

  const handleCancelEdit = () => {
    setEditingVariantId(null)
    setEditDraft(EMPTY_VARIANT_DRAFT)
    setErrorMsg(null)
  }

  const handleSaveEdit = async (variantId: string) => {
    const nameEn = editDraft.name_en.trim()
    const nameKm = editDraft.name_km.trim()
    if (!nameEn) {
      setErrorMsg(isKm ? 'សូមបញ្ចូលឈ្មោះទំហំមុខម្ហូប' : 'Please enter variant name.')
      return
    }

    setErrorMsg(null)
    try {
      await updateVariantMutation.mutateAsync({
        variantId,
        payload: {
          variant_group: editDraft.variant_group || 'Size',
          name_en: nameEn,
          name_km: nameKm || undefined,
          price_adjustment: editDraft.price_adjustment,
          is_default: editDraft.is_default,
        },
      })
      setEditingVariantId(null)
      setEditDraft(EMPTY_VARIANT_DRAFT)
    } catch {
      setErrorMsg(
        isKm
          ? 'មិនអាចកែប្រែទំហំមុខម្ហូបបានទេ។ សូមព្យាយាមម្តងទៀត។'
          : 'Could not update variant. Please try again.'
      )
    }
  }

  const handleDeleteVariant = async (variantId: string) => {
    setErrorMsg(null)
    try {
      await deleteVariantMutation.mutateAsync(variantId)
    } catch {
      setErrorMsg(
        isKm
          ? 'មិនអាចលុបទំហំមុខម្ហូបបានទេ។ សូមព្យាយាមម្តងទៀត។'
          : 'Could not delete variant. Please try again.'
      )
    }
  }

  const isSubmitting =
    createVariantMutation.isPending ||
    batchCreateMutation.isPending ||
    updateVariantMutation.isPending ||
    deleteVariantMutation.isPending

  return (
    <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
          <span>{isKm ? 'ទំហំ និងប្រភេទ (Sizes & Variants)' : 'Sizes & Variants'}</span>
          {variants.length > 0 && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-mono">
              {variants.length}
            </span>
          )}
        </h4>

        <div className="flex items-center gap-1.5 flex-wrap">
          {variants.length === 0 && !isAdding && (
            <>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleAddPresetSizes('regular_large')}
                className="px-2.5 py-1.5 text-xs font-semibold rounded-full border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{isKm ? '+ ធម្មតា / ធំ' : '+ Regular / Large'}</span>
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleAddPresetSizes('sml')}
                className="px-2.5 py-1.5 text-xs font-semibold rounded-full border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
              >
                + S / M / L
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleAddPresetSizes('hot_iced')}
                className="px-2.5 py-1.5 text-xs font-semibold rounded-full border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
              >
                {isKm ? '+ ក្តៅ / ទឹកកក' : '+ Hot / Iced'}
              </button>
            </>
          )}

          {!isAdding && (
            <button
              type="button"
              onClick={() => {
                setIsAdding(true)
                setEditingVariantId(null)
                setErrorMsg(null)
              }}
              className="px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-full bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{isKm ? 'បន្ថែមទំហំ' : 'Add Size'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Loading indicator */}
      {isLoading && (
        <div className="flex items-center gap-2 py-2 text-xs text-zinc-400">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>{isKm ? 'កំពុងផ្ទុកទំហំ...' : 'Loading variants...'}</span>
        </div>
      )}

      {/* Existing Variants List */}
      {variants.length > 0 && (
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
          {variants.map((v) =>
            editingVariantId === v.id ? (
              <div
                key={v.id}
                className="py-2.5 space-y-2.5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 block mb-1">
                      {isKm ? 'ឈ្មោះទំហំ (EN)' : 'Size Name (EN)'} *
                    </label>
                    <input
                      type="text"
                      value={editDraft.name_en}
                      onChange={(e) => setEditDraft({ ...editDraft, name_en: e.target.value })}
                      placeholder={isKm ? 'បញ្ចូលឈ្មោះទំហំជាភាសាអង់គ្លេស' : 'Enter size name in English'}
                      className="w-full px-3.5 py-1.5 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs outline-none focus:border-zinc-900 dark:focus:border-zinc-100"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 block mb-1">
                      {isKm ? 'ឈ្មោះទំហំ (KM)' : 'Size Name (KM)'}
                    </label>
                    <input
                      type="text"
                      value={editDraft.name_km}
                      onChange={(e) => setEditDraft({ ...editDraft, name_km: e.target.value })}
                      placeholder={isKm ? 'បញ្ចូលឈ្មោះទំហំជាភាសាខ្មែរ' : 'Enter size name in Khmer'}
                      className="w-full px-3.5 py-1.5 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs outline-none focus:border-zinc-900 dark:focus:border-zinc-100"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 block mb-1">
                      {isKm ? 'តម្លៃបន្ថែម ($)' : 'Price Delta ($)'}
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      value={editDraft.price_adjustment}
                      onChange={(e) =>
                        setEditDraft({
                          ...editDraft,
                          price_adjustment: parseFloat(e.target.value) || 0,
                        })
                      }
                      placeholder={isKm ? 'បញ្ចូលតម្លៃបន្ថែម (USD)' : 'Enter price adjustment (USD)'}
                      className="w-full px-3.5 py-1.5 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-mono outline-none focus:border-zinc-900 dark:focus:border-zinc-100"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-700 dark:text-zinc-300">
                    <input
                      type="checkbox"
                      checked={editDraft.is_default}
                      onChange={(e) => setEditDraft({ ...editDraft, is_default: e.target.checked })}
                      className="rounded border-zinc-300 text-emerald-600 focus:ring-0"
                    />
                    <span>{isKm ? 'កំណត់ជាទំហំលំនាំដើម' : 'Set as default size'}</span>
                  </label>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="px-3.5 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
                    >
                      {isKm ? 'បោះបង់' : 'Cancel'}
                    </button>

                    <button
                      type="button"
                      disabled={
                        isSubmitting ||
                        (editDraft.name_en.trim() === (v.name_en || '').trim() &&
                          editDraft.name_km.trim() === (v.name_km || '').trim() &&
                          Number(editDraft.price_adjustment || 0) === Number(v.price_adjustment || 0) &&
                          Boolean(editDraft.is_default) === Boolean(v.is_default))
                      }
                      onClick={() => handleSaveEdit(v.id)}
                      className="px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-semibold text-white flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      {updateVariantMutation.isPending ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Check className="w-3.5 h-3.5" />
                      )}
                      <span>{isKm ? 'រក្សាទុក' : 'Save'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div
                key={v.id}
                className="flex items-center justify-between py-2 transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-semibold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 truncate">
                    {isKm && v.name_km ? v.name_km : v.name_en}
                  </span>
                  {v.name_km && v.name_en && (
                    <span className="text-xs text-zinc-400 truncate">
                      ({isKm ? v.name_en : v.name_km})
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono font-semibold text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 mr-1.5">
                    {Number(v.price_adjustment) >= 0
                      ? `+$${Number(v.price_adjustment).toFixed(2)}`
                      : `-$${Math.abs(Number(v.price_adjustment)).toFixed(2)}`}
                  </span>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleStartEdit(v)}
                    title={isKm ? 'កែប្រែទំហំនេះ' : 'Edit Variant'}
                    className="w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleDeleteVariant(v.id)}
                    title={isKm ? 'លុបទំហំនេះ' : 'Delete Variant'}
                    className="w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      )}

      {/* Add Variant Inline Form */}
      {isAdding && (
        <div className="pt-2.5 border-t border-zinc-100 dark:border-zinc-800 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 block mb-1">
                {isKm ? 'ឈ្មោះទំហំ (EN)' : 'Size Name (EN)'} *
              </label>
              <input
                type="text"
                autoFocus
                value={draft.name_en}
                onChange={(e) => setDraft({ ...draft, name_en: e.target.value })}
                placeholder={isKm ? 'បញ្ចូលឈ្មោះទំហំជាភាសាអង់គ្លេស' : 'Enter size name in English'}
                className="w-full px-3.5 py-1.5 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs outline-none focus:border-zinc-900 dark:focus:border-zinc-100"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 block mb-1">
                {isKm ? 'ឈ្មោះទំហំ (KM)' : 'Size Name (KM)'}
              </label>
              <input
                type="text"
                value={draft.name_km}
                onChange={(e) => setDraft({ ...draft, name_km: e.target.value })}
                placeholder={isKm ? 'បញ្ចូលឈ្មោះទំហំជាភាសាខ្មែរ' : 'Enter size name in Khmer'}
                className="w-full px-3.5 py-1.5 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs outline-none focus:border-zinc-900 dark:focus:border-zinc-100"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 block mb-1">
                {isKm ? 'តម្លៃបន្ថែម ($)' : 'Price Delta ($)'}
              </label>
              <input
                type="number"
                step="0.05"
                value={draft.price_adjustment}
                onChange={(e) =>
                  setDraft({ ...draft, price_adjustment: parseFloat(e.target.value) || 0 })
                }
                placeholder={isKm ? 'បញ្ចូលតម្លៃបន្ថែម (USD)' : 'Enter price adjustment (USD)'}
                className="w-full px-3.5 py-1.5 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-mono outline-none focus:border-zinc-900 dark:focus:border-zinc-100"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setIsAdding(false)
                setDraft(EMPTY_VARIANT_DRAFT)
                setErrorMsg(null)
              }}
              className="px-3.5 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
            >
              {isKm ? 'បោះបង់' : 'Cancel'}
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSaveVariant}
              className="px-4 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-xs font-semibold text-white flex items-center gap-1 transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              <span>{isKm ? 'រក្សាទុក' : 'Save'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Pure inline error text without cards or containers */}
      {errorMsg && (
        <p className="text-xs text-rose-600 dark:text-rose-400">
          {errorMsg}
        </p>
      )}
    </div>
  )
}
