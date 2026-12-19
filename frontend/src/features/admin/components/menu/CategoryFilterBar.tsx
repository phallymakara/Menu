import type { FC, MouseEvent } from 'react'
import { Edit3, Search, X } from '@/components/ui/BrandIcons'
import { useLanguageStore } from '@/stores/useLanguageStore'
import type { Category } from '../../types/admin.types'

interface CategoryFilterBarProps {
  categories: Category[]
  activeCategory: string
  onCategoryChange: (categoryId: string) => void
  onEditCategory: (category: Category, e?: MouseEvent<HTMLElement>) => void
  onReorder?: (newCategories: Category[]) => void
  searchQuery: string
  onSearchChange: (query: string) => void
}

export const CategoryFilterBar: FC<CategoryFilterBarProps> = ({
  categories,
  activeCategory,
  onCategoryChange,
  onEditCategory,
  searchQuery,
  onSearchChange,
}) => {
  const { language } = useLanguageStore()
  const isKm = language === 'km'

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      {/* Category Pills & Reorder Button */}
      <div className="flex items-center gap-2 overflow-x-auto py-1.5 px-0.5 no-scrollbar">
        <button
          type="button"
          onClick={() => onCategoryChange('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shadow-md shadow-zinc-900/10 hover:shadow-lg ${
            activeCategory === 'all'
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
              : 'border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          {isKm ? 'ទាំងអស់' : 'All Items'}
        </button>

        {categories.map((c) => (
          <div key={c.id} className="relative group shrink-0 flex items-center">
            <button
              type="button"
              onClick={() => onCategoryChange(c.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shadow-md shadow-zinc-900/10 hover:shadow-lg ${
                activeCategory === c.id
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              {isKm ? c.name_km : c.name_en}
            </button>

            {/* Edit category button on hover */}
            <button
              type="button"
              onClick={(e) => onEditCategory(c, e)}
              title="Edit Category"
              className="hidden group-hover:inline-flex absolute -top-1 -right-1 p-1 rounded-md bg-zinc-800 text-white dark:bg-zinc-200 dark:text-zinc-900 hover:scale-105 transition-transform"
            >
              <Edit3 className="w-2.5 h-2.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Search Field with properly aligned placeholder and icon */}
      <div className="relative w-full sm:w-72 shrink-0 flex items-center">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={isKm ? 'ស្វែងរកតាមឈ្មោះមុខម្ហូប…' : 'Search by item name…'}
          className="w-full h-9 pl-10 pr-8 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 placeholder:text-xs leading-normal outline-none focus:border-zinc-900 dark:focus:border-zinc-300 transition-all shadow-md shadow-zinc-900/10 focus:shadow-lg"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  )
}
