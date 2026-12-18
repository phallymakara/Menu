import { useState, type FC } from 'react'
import { Check, Plus, Trash2, X } from 'lucide-react'
import { useLanguageStore } from '@/stores/useLanguageStore'
import type { ModifierGroup, ModifierOption } from '../../types/admin.types'

interface ItemOptionsEditorProps {
  modifierGroups: ModifierGroup[]
  onChange: (groups: ModifierGroup[]) => void
}

const EMPTY_OPTION_DRAFT = { name_en: '', name_km: '', price_usd: '' }

const EMPTY_GROUP_DRAFT = {
  name_en: '',
  name_km: '',
  selection_type: 'SINGLE' as 'SINGLE' | 'MULTI',
  is_required: false,
}

/** Multi-group flexible options editor: create/configure option groups and options inside each group. */
export const ItemOptionsEditor: FC<ItemOptionsEditorProps> = ({ modifierGroups, onChange }) => {
  const { language } = useLanguageStore()
  const isKm = language === 'km'

  const [isAddingGroup, setIsAddingGroup] = useState(false)
  const [groupDraft, setGroupDraft] = useState(EMPTY_GROUP_DRAFT)
  const [addingOptionGroupId, setAddingOptionGroupId] = useState<string | null>(null)
  const [optionDraft, setOptionDraft] = useState(EMPTY_OPTION_DRAFT)

  const handleCreateGroup = () => {
    const nameEn = groupDraft.name_en.trim()
    const nameKm = groupDraft.name_km.trim()
    if (!nameEn && !nameKm) return

    const newGroup: ModifierGroup = {
      id: `grp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name_en: nameEn || nameKm,
      name_km: nameKm || nameEn,
      is_required: groupDraft.is_required,
      min_selections: groupDraft.is_required ? 1 : 0,
      max_selections: groupDraft.selection_type === 'SINGLE' ? 1 : 20,
      options: [],
    }
    onChange([...modifierGroups, newGroup])
    setGroupDraft(EMPTY_GROUP_DRAFT)
    setIsAddingGroup(false)
    setAddingOptionGroupId(newGroup.id)
    setOptionDraft(EMPTY_OPTION_DRAFT)
  }

  const handleUpdateGroup = (groupId: string, patch: Partial<ModifierGroup>) => {
    onChange(
      modifierGroups.map((g) => (g.id === groupId ? { ...g, ...patch } : g))
    )
  }

  const handleDeleteGroup = (groupId: string) => {
    onChange(modifierGroups.filter((g) => g.id !== groupId))
    if (addingOptionGroupId === groupId) {
      setAddingOptionGroupId(null)
      setOptionDraft(EMPTY_OPTION_DRAFT)
    }
  }

  const handleAddOptionToGroup = (groupId: string) => {
    const nameEn = optionDraft.name_en.trim()
    const nameKm = optionDraft.name_km.trim()
    if (!nameEn && !nameKm) return

    const newOption: ModifierOption = {
      id: `opt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name_en: nameEn || nameKm,
      name_km: nameKm || nameEn,
      price_usd: parseFloat(optionDraft.price_usd) || 0,
      is_default: false,
    }

    onChange(
      modifierGroups.map((g) =>
        g.id === groupId ? { ...g, options: [...g.options, newOption] } : g
      )
    )
    setAddingOptionGroupId(null)
    setOptionDraft(EMPTY_OPTION_DRAFT)
  }

  const handleRemoveOptionFromGroup = (groupId: string, optionId: string) => {
    onChange(
      modifierGroups.map((g) =>
        g.id === groupId
          ? { ...g, options: g.options.filter((o) => o.id !== optionId) }
          : g
      )
    )
  }

  return (
    <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
          <span>{isKm ? 'ក្រុមជម្រើសបន្ថែម' : 'Option Groups'}</span>
          {modifierGroups.length > 0 && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-mono">
              {modifierGroups.length}
            </span>
          )}
        </h4>

        {!isAddingGroup && (
          <button
            type="button"
            onClick={() => {
              setIsAddingGroup(true)
              setGroupDraft(EMPTY_GROUP_DRAFT)
            }}
            className="px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{isKm ? 'បន្ថែមក្រុមជម្រើស' : 'Add Option Group'}</span>
          </button>
        )}
      </div>

      {/* Inline New Option Group Builder */}
      {isAddingGroup && (
        <div className="pt-2.5 border-t border-zinc-100 dark:border-zinc-800 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={groupDraft.name_en}
              onChange={(e) => setGroupDraft({ ...groupDraft, name_en: e.target.value })}
              placeholder={isKm ? 'ឈ្មោះក្រុម (EN) ឧ. Ice Level' : 'Group Name (EN), e.g. Ice Level'}
              className="w-full h-9 px-3.5 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs sm:text-sm outline-none focus:border-emerald-600"
            />
            <input
              type="text"
              value={groupDraft.name_km}
              onChange={(e) => setGroupDraft({ ...groupDraft, name_km: e.target.value })}
              placeholder={isKm ? 'ឈ្មោះក្រុម (KM) ឧ. កម្រិតទឹកកក' : 'Group Name (KM), e.g. កម្រិតទឹកកក'}
              className="w-full h-9 px-3.5 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs sm:text-sm outline-none focus:border-emerald-600"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setGroupDraft({ ...groupDraft, selection_type: 'SINGLE' })}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  groupDraft.selection_type === 'SINGLE'
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300'
                }`}
              >
                {isKm ? 'រើសបាន ១' : 'Single Select'}
              </button>
              <button
                type="button"
                onClick={() => setGroupDraft({ ...groupDraft, selection_type: 'MULTI' })}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  groupDraft.selection_type === 'MULTI'
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300'
                }`}
              >
                {isKm ? 'រើសបានច្រើន' : 'Multi Select'}
              </button>
              <label className="flex items-center gap-1.5 text-xs text-zinc-700 dark:text-zinc-300 ml-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={groupDraft.is_required}
                  onChange={(e) => setGroupDraft({ ...groupDraft, is_required: e.target.checked })}
                  className="rounded border-zinc-300 text-emerald-600 focus:ring-0"
                />
                <span>{isKm ? 'តម្រូវឱ្យរើស' : 'Required'}</span>
              </label>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setIsAddingGroup(false)
                  setGroupDraft(EMPTY_GROUP_DRAFT)
                }}
                className="px-3 py-1.5 rounded-full border border-zinc-300 dark:border-zinc-700 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                {isKm ? 'បោះបង់' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleCreateGroup}
                className="px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{isKm ? 'បង្កើតក្រុម' : 'Create Group'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Existing Option Groups */}
      {modifierGroups.length > 0 && (
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
          {modifierGroups.map((grp) => {
            const isSingle = grp.max_selections === 1
            return (
              <div
                key={grp.id}
                className="py-3 first:pt-1 last:pb-0 space-y-2"
              >
                {/* Group Header */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100">
                        {isKm && grp.name_km ? grp.name_km : grp.name_en}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateGroup(grp.id, {
                            max_selections: isSingle ? 20 : 1,
                          })
                        }
                        title={isKm ? 'ចុចដើម្បីប្តូររបៀបជ្រើសរើស' : 'Click to toggle single/multi select'}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition-colors cursor-pointer ${
                          isSingle
                            ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 hover:text-zinc-700 dark:hover:text-zinc-300'
                            : 'bg-emerald-600 text-white hover:bg-emerald-700'
                        }`}
                      >
                        {isSingle
                          ? isKm
                            ? 'រើសបាន ១'
                            : 'Single'
                          : isKm
                            ? 'រើសបានច្រើន'
                            : 'Multi'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateGroup(grp.id, {
                            is_required: !grp.is_required,
                            min_selections: !grp.is_required ? 1 : 0,
                          })
                        }
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition-colors cursor-pointer ${
                          grp.is_required
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 hover:text-zinc-700 dark:hover:text-zinc-300'
                        }`}
                      >
                        {grp.is_required
                          ? isKm
                            ? 'តម្រូវ'
                            : 'Required'
                          : isKm
                            ? 'ស្រេចចិត្ត'
                            : 'Optional'}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setAddingOptionGroupId(grp.id)
                        setOptionDraft(EMPTY_OPTION_DRAFT)
                      }}
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-500 text-zinc-700 dark:text-zinc-200 flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{isKm ? 'បន្ថែមជម្រើស' : 'Add Option'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteGroup(grp.id)}
                      title={isKm ? 'លុបក្រុម' : 'Delete Group'}
                      className="p-1.5 rounded-full text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Group Options List */}
                {grp.options.length > 0 && (
                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800/60 pl-2">
                    {grp.options.map((opt) => (
                      <div
                        key={opt.id}
                        className="flex items-center justify-between py-1.5 text-xs"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                            {isKm && opt.name_km ? opt.name_km : opt.name_en}
                          </span>
                          {opt.name_km && opt.name_en && opt.name_km !== opt.name_en && (
                            <span className="text-[11px] text-zinc-400 truncate">
                              ({isKm ? opt.name_en : opt.name_km})
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono font-semibold text-zinc-700 dark:text-zinc-300">
                            +${Number(opt.price_usd || 0).toFixed(2)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveOptionFromGroup(grp.id, opt.id)}
                            aria-label="Remove option"
                            className="p-1 text-zinc-400 hover:text-red-600 dark:hover:text-red-400 rounded-full transition-colors cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Inline Add Option to This Group */}
                {addingOptionGroupId === grp.id && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 min-w-0">
                      <input
                        type="text"
                        value={optionDraft.name_en}
                        onChange={(e) => setOptionDraft({ ...optionDraft, name_en: e.target.value })}
                        placeholder={isKm ? 'ជម្រើស (EN) ឧ. Less Ice' : 'Option (EN), e.g. Less Ice'}
                        className="w-full min-w-0 h-9 px-3.5 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs outline-none focus:border-emerald-600"
                      />
                      <input
                        type="text"
                        value={optionDraft.name_km}
                        onChange={(e) => setOptionDraft({ ...optionDraft, name_km: e.target.value })}
                        placeholder={isKm ? 'ជម្រើស (KM) ឧ. ទឹកកកតិច' : 'Option (KM), e.g. ទឹកកកតិច'}
                        className="w-full min-w-0 h-9 px-3.5 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs outline-none focus:border-emerald-600"
                      />
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="relative w-24 shrink-0">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-xs font-mono">
                          $
                        </span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={optionDraft.price_usd}
                          onChange={(e) => setOptionDraft({ ...optionDraft, price_usd: e.target.value })}
                          placeholder={isKm ? 'ឧ. 0.50' : 'e.g. 0.50'}
                          className="w-full h-9 pl-6 pr-3 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-mono text-right outline-none focus:border-emerald-600"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddOptionToGroup(grp.id)}
                        title={isKm ? 'រក្សាទុកជម្រើស' : 'Save Option'}
                        className="w-8 h-8 flex items-center justify-center rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddingOptionGroupId(null)
                          setOptionDraft(EMPTY_OPTION_DRAFT)
                        }}
                        title={isKm ? 'បោះបង់' : 'Cancel'}
                        className="w-8 h-8 flex items-center justify-center rounded-full border border-zinc-300 dark:border-zinc-700 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 shrink-0 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
