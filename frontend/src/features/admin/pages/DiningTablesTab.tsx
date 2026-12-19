import { useState, useEffect, type FC } from 'react'
import {
  Plus,
  Printer,
  Trash2,
  ExternalLink,
  X,
  Loader2,
  Download,
  Pencil,
  ChevronUp,
  ChevronDown,
  RefreshCw,
} from '@/components/ui/BrandIcons'
import { useQueryClient } from '@tanstack/react-query'
import { useLanguageStore } from '@/stores/useLanguageStore'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { apiFetch } from '@/lib/api-client'
import { unwrap } from '@/lib/api-error'
import { useBusinesses, useBranches } from '../hooks/useTenantQueries'
import {
  getAnchoredModalStyle,
  toAnchorRect,
  type AnchorRect,
} from '../components/staff/StaffMemberDetailModal'
import {
  useDiningAreas,
  useCreateDiningArea,
  useUpdateDiningArea,
  useDeleteDiningArea,
  useReorderDiningAreas,
  useTables,
  useBatchCreateTables,
  useCreateTable,
  useTableDetail,
  useUpdateTable,
  useDeleteTable,
  useDownloadTableQrZip,
  useTableQrCodes,
  useSingleTableQr,
  useRegenerateTableQr,
  type DiningAreaResponse,
} from '../hooks/useTableQueries'
import type { DiningZone, DiningTable } from '../types/admin.types'
import { EmenuLoader } from '@/components/ui/EmenuLoader'
import { isUuid } from '@/lib/utils'

/** Custom emerald-branded icon for the Regenerate Table QR modal header. */
const RegenQrBrandIcon: FC<{ className?: string }> = ({
  className = 'w-6 h-6 shrink-0',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    {/* QR Finder Frame */}
    <rect
      x="3.5"
      y="3.5"
      width="7"
      height="7"
      rx="1.8"
      className="fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.6"
    />
    <rect
      x="6"
      y="6"
      width="2"
      height="2"
      rx="0.5"
      className="fill-emerald-600 dark:fill-emerald-400"
    />
    {/* Bottom-Left QR Finder */}
    <rect
      x="3.5"
      y="13.5"
      width="7"
      height="7"
      rx="1.8"
      className="fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.6"
    />
    <rect
      x="6"
      y="16"
      width="2"
      height="2"
      rx="0.5"
      className="fill-emerald-600 dark:fill-emerald-400"
    />
    {/* Top-Right QR Finder */}
    <rect
      x="13.5"
      y="3.5"
      width="7"
      height="7"
      rx="1.8"
      className="fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.6"
    />
    {/* Refresh Arc in Bottom-Right */}
    <path
      d="M19.8 16.5a3.3 3.3 0 1 1-1.2-2.6"
      className="stroke-amber-600 dark:stroke-amber-400"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
    <path
      d="M19.8 12.6v2.3h-2.3"
      className="stroke-amber-600 dark:stroke-amber-400"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Brand Security Dot */}
    <circle
      cx="17"
      cy="7"
      r="1.6"
      className="fill-emerald-500"
    />
  </svg>
)

/** Custom emerald-branded icon for the Reorder Dining Areas modal header & trigger. */
const ReorderZonesBrandIcon: FC<{ className?: string }> = ({
  className = 'w-6 h-6 shrink-0',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    {/* Stacked dining zone cards (left) */}
    <rect
      x="3"
      y="4"
      width="10.5"
      height="4.4"
      rx="1.5"
      className="fill-emerald-500/20 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.5"
    />
    <rect
      x="3"
      y="9.8"
      width="10.5"
      height="4.4"
      rx="1.5"
      className="fill-emerald-500/10 stroke-emerald-600/80 dark:stroke-emerald-400/80"
      strokeWidth="1.5"
    />
    <rect
      x="3"
      y="15.6"
      width="10.5"
      height="4.4"
      rx="1.5"
      className="fill-emerald-500/5 stroke-emerald-600/60 dark:stroke-emerald-400/60"
      strokeWidth="1.5"
    />
    {/* Table dots inside each zone row */}
    <circle cx="5.6" cy="6.2" r="0.9" className="fill-emerald-600 dark:fill-emerald-400" />
    <circle cx="5.6" cy="12" r="0.9" className="fill-emerald-600/80 dark:fill-emerald-400/80" />
    <circle cx="5.6" cy="17.8" r="0.9" className="fill-emerald-600/60 dark:fill-emerald-400/60" />
    {/* Mini lines representing zone labels */}
    <path
      d="M8.1 6.2h3.1M8.1 12h3.1M8.1 17.8h3.1"
      className="stroke-emerald-700/70 dark:stroke-emerald-300/70"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
    {/* Reorder up/down arrows (right) */}
    <path
      d="M18.2 5v14"
      className="stroke-amber-600 dark:stroke-amber-400"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
    <path
      d="M15.8 7.5 18.2 4.8l2.4 2.7"
      className="stroke-amber-600 dark:stroke-amber-400"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15.8 16.5 18.2 19.2l2.4-2.7"
      className="stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

/** Custom red-branded delete icon for Delete Table and Delete Dining Area popups. */
const DeleteBrandIcon: FC<{ className?: string }> = ({
  className = 'w-5 h-5 shrink-0',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M5.5 7.2h13l-1 12.1a2 2 0 0 1-2 1.8H8.5a2 2 0 0 1-2-1.8L5.5 7.2z"
      className="fill-red-500/15 stroke-red-600 dark:stroke-red-400"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M4 7.2h16M9.5 7.2V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v2.2M10 11.3v5.4M14 11.3v5.4"
      className="stroke-red-600 dark:stroke-red-400"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <circle
      cx="18.2"
      cy="5.8"
      r="1.8"
      className="fill-red-500 stroke-white dark:stroke-zinc-900"
      strokeWidth="1.2"
    />
  </svg>
)

export const DiningTablesTab: FC = () => {
  const { language } = useLanguageStore()
  const queryClient = useQueryClient()

  const [businessId, setBusinessId] = useState<string | null>(
    localStorage.getItem('emenu_business_id')
  )
  const [branchId, setBranchId] = useState<string | null>(() => {
    const saved = localStorage.getItem('emenu_branch_id')
    return saved && saved !== 'all' && isUuid(saved) ? saved : null
  })

  const [zones, setZones] = useState<DiningZone[]>([])
  const [tables, setTables] = useState<DiningTable[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDownloadingZip, setIsDownloadingZip] = useState(false)
  const [errorMessage] = useState<string | null>(null)

  const [activeZone, setActiveZone] = useState<string>('all')
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false)
  const [batchAnchorRect, setBatchAnchorRect] = useState<AnchorRect | null>(null)
  const [isZoneModalOpen, setIsZoneModalOpen] = useState(false)
  const [zoneAnchorRect, setZoneAnchorRect] = useState<AnchorRect | null>(null)
  const [editAreaAnchorRect, setEditAreaAnchorRect] = useState<AnchorRect | null>(null)
  const [reorderAnchorRect, setReorderAnchorRect] = useState<AnchorRect | null>(null)
  const [singleTableAnchorRect, setSingleTableAnchorRect] = useState<AnchorRect | null>(null)
  const [editTableAnchorRect, setEditTableAnchorRect] = useState<AnchorRect | null>(null)
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false)
  const [selectedTableForPrint, setSelectedTableForPrint] = useState<DiningTable | null>(null)
  const [printAnchorRect, setPrintAnchorRect] = useState<AnchorRect | null>(null)
  const [deleteTableTarget, setDeleteTableTarget] = useState<{
    table: DiningTable
    anchorRect: AnchorRect
  } | null>(null)
  const [isDeletingTable, setIsDeletingTable] = useState(false)
  const [deleteAreaAnchorRect, setDeleteAreaAnchorRect] = useState<AnchorRect | null>(null)

  // Batch Form State
  const [batchCount, setBatchCount] = useState('')
  const [batchCapacity, setBatchCapacity] = useState('')
  const [batchZoneId, setBatchZoneId] = useState('')
  const [batchErrors, setBatchErrors] = useState<Record<string, string>>({})

  // Zone Form State
  const [zoneForm, setZoneForm] = useState({
    name_en: '',
    name_km: '',
    service_charge: '',
    minimum_spend: '',
  })
  const [zoneErrors, setZoneErrors] = useState<Record<string, string>>({})

  // Area Management Modals State
  const [isEditAreaModalOpen, setIsEditAreaModalOpen] = useState(false)
  const [editAreaId, setEditAreaId] = useState<string | null>(null)
  const [editAreaForm, setEditAreaForm] = useState({
    name_en: '',
    name_km: '',
    service_charge: '',
    minimum_spend: '',
    is_active: true,
  })
  const [editAreaErrors, setEditAreaErrors] = useState<Record<string, string>>({})
  const [editAreaInitialSnapshot, setEditAreaInitialSnapshot] = useState('')
  const [isDeleteAreaModalOpen, setIsDeleteAreaModalOpen] = useState(false)
  const [isReorderModalOpen, setIsReorderModalOpen] = useState(false)
  const [reorderList, setReorderList] = useState<DiningAreaResponse[]>([])

  // Table QR Actions State
  const [isDownloadingSingleQr, setIsDownloadingSingleQr] = useState(false)
  const [isRegenModalOpen, setIsRegenModalOpen] = useState(false)
  const [tableForRegen, setTableForRegen] = useState<DiningTable | null>(null)
  const [regenAnchorRect, setRegenAnchorRect] = useState<AnchorRect | null>(null)
  const [isRegenerating, setIsRegenerating] = useState(false)

  // Single Table Form State
  const [isSingleTableModalOpen, setIsSingleTableModalOpen] = useState(false)
  const [singleTableForm, setSingleTableForm] = useState({
    table_number: '',
    capacity: '4',
    dining_area_id: '',
  })
  const [singleTableErrors, setSingleTableErrors] = useState<Record<string, string>>({})

  // Edit Table Form State
  const [isEditTableModalOpen, setIsEditTableModalOpen] = useState(false)
  const [editTableForm, setEditTableForm] = useState({
    id: '',
    table_number: '',
    capacity: '4',
    dining_area_id: '',
    is_active: true,
  })
  const [editTableErrors, setEditTableErrors] = useState<Record<string, string>>({})
  const [editTableInitialSnapshot, setEditTableInitialSnapshot] = useState('')
  const [inspectingTableId, setInspectingTableId] = useState<string | null>(null)

  // 1. TanStack Query: Tenant Resolution
  const { data: businesses = [] } = useBusinesses()

  useEffect(() => {
    if (!businessId && businesses.length > 0) {
      setBusinessId(businesses[0].id)
      localStorage.setItem('emenu_business_id', businesses[0].id)
    }
  }, [businesses, businessId])

  const { data: branches = [] } = useBranches(businessId)

  useEffect(() => {
    if (branches.length > 0) {
      const stored = localStorage.getItem('emenu_branch_id')
      const target = stored && stored !== 'all' && isUuid(stored) && branches.some((b) => b.id === stored)
        ? stored
        : branches[0].id
      if (!branchId || (branchId !== target && !branches.some((b) => b.id === branchId))) {
        setBranchId(target)
      }
    }
  }, [branches, branchId])

  const [isSwitchingBranch, setIsSwitchingBranch] = useState(false)

  useEffect(() => {
    const handleBranchChanged = (e: any) => {
      const newBranchId = e.detail?.branchId
      const target = (newBranchId && newBranchId !== 'all' && isUuid(newBranchId)) ? newBranchId : branches[0]?.id
      if (target) {
        setIsSwitchingBranch(true)
        setBranchId(target)
        setTables([])
        setZones([])
        queryClient.invalidateQueries({ queryKey: ['dining-areas'] })
        queryClient.invalidateQueries({ queryKey: ['tables'] })
      }
    }
    window.addEventListener('emenu:branch-changed', handleBranchChanged)
    return () => window.removeEventListener('emenu:branch-changed', handleBranchChanged)
  }, [branches, queryClient])

  // 2. TanStack Query: Fetch Dining Areas & Tables
  const { data: rawAreas = [], isLoading: isAreasLoading } = useDiningAreas(businessId, branchId)
  const { data: rawTables = [], isLoading: isTablesLoading } = useTables(businessId, branchId)
  const createAreaMutation = useCreateDiningArea(businessId, branchId)
  const updateAreaMutation = useUpdateDiningArea(businessId, branchId)
  const deleteAreaMutation = useDeleteDiningArea(businessId, branchId)
  const reorderAreaMutation = useReorderDiningAreas(businessId, branchId)
  const batchCreateMutation = useBatchCreateTables(businessId, branchId)
  const createTableMutation = useCreateTable(businessId, branchId)
  const updateTableMutation = useUpdateTable(businessId, branchId)
  const { data: tableDetail, isLoading: isLoadingTableDetail } = useTableDetail(
    businessId,
    branchId,
    inspectingTableId
  )
  const deleteTableMutation = useDeleteTable(businessId, branchId)
  const downloadQrZipMutation = useDownloadTableQrZip(businessId, branchId)
  const singleQrMutation = useSingleTableQr(businessId, branchId)
  const regenQrMutation = useRegenerateTableQr(businessId, branchId)
  const { data: qrCodes } = useTableQrCodes(businessId, branchId)

  const isLoading = isSwitchingBranch || ((isAreasLoading || isTablesLoading) && tables.length === 0)

  useEffect(() => {
    const mappedZones: DiningZone[] = rawAreas.map((z) => ({
      id: z.id,
      name_en: z.name_en,
      name_km: z.name_km || z.name_en,
      tables_count: (z as any).tables_count || 0,
    }))
    setZones(mappedZones)
    if (!batchZoneId && mappedZones.length > 0) {
      setBatchZoneId(mappedZones[0].id)
    }
    setIsSwitchingBranch(false)
  }, [rawAreas, batchZoneId])

  useEffect(() => {
    const mappedTables: DiningTable[] = rawTables.map((t) => ({
      id: t.id,
      table_number: t.table_number,
      zone_id: t.dining_area_id || '',
      zone_name: rawAreas.find((a) => a.id === t.dining_area_id)?.name_en || 'Main Area',
      capacity: t.max_capacity || 4,
      qr_token: t.qr_code_token || t.id,
      status: (t.status || 'AVAILABLE') as any,
    }))
    setTables(mappedTables)
    setIsSwitchingBranch(false)
  }, [rawTables, rawAreas])

  useEffect(() => {
    if (!isAreasLoading && !isTablesLoading) {
      setIsSwitchingBranch(false)
    }
  }, [isAreasLoading, isTablesLoading])

  // 3. Delete Table from Tenant DB
  const handleConfirmDeleteTable = async () => {
    if (!deleteTableTarget) return
    const tableId = deleteTableTarget.table.id
    if (!isUuid(tableId)) {
      setTables(tables.filter((t) => t.id !== tableId))
      setDeleteTableTarget(null)
      return
    }

    setIsDeletingTable(true)
    try {
      if (isUuid(businessId) && isUuid(branchId)) {
        await deleteTableMutation.mutateAsync(tableId)
      }
      setTables(tables.filter((t) => t.id !== tableId))
      setDeleteTableTarget(null)
    } catch {
      alert(language === 'km' ? 'មិនអាចលុបតុបានទេ' : 'Failed to delete table')
    } finally {
      setIsDeletingTable(false)
    }
  }

  // 4. Create Zone Form
  const handleCreateZone = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!zoneForm.name_en.trim()) {
      setZoneErrors({ name_en: language === 'km' ? 'សូមបញ្ចូលឈ្មោះតំបន់' : 'Zone name is required' })
      return
    }

    setIsSubmitting(true)
    try {
      if (isUuid(businessId) && isUuid(branchId)) {
        await createAreaMutation.mutateAsync({
          name_en: zoneForm.name_en.trim(),
          name_km: zoneForm.name_km.trim() || zoneForm.name_en.trim(),
          display_order: rawAreas.length + 1,
          is_active: true,
          service_charge_amount: zoneForm.service_charge ? Number(zoneForm.service_charge) : null,
          minimum_spend: zoneForm.minimum_spend ? Number(zoneForm.minimum_spend) : null,
        } as any)
      }
      setZoneForm({ name_en: '', name_km: '', service_charge: '', minimum_spend: '' })
      setIsZoneModalOpen(false)
    } catch {
      alert(language === 'km' ? 'មិនអាចបង្កើតតំបន់បានទេ' : 'Failed to create dining area')
    } finally {
      setIsSubmitting(false)
    }
  }

  // 4b. Open Edit Zone Modal (Calls single area GET endpoint)
  const handleOpenEditArea = async (areaId: string, anchorRect?: AnchorRect | null) => {
    if (!businessId || !branchId || !isUuid(areaId)) return
    setEditAreaAnchorRect(anchorRect ?? null)
    setIsSubmitting(true)
    try {
      const area = unwrap(
        await apiFetch.GET('/api/v1/businesses/{business_id}/branches/{branch_id}/areas/{area_id}', {
          params: { path: { business_id: businessId, branch_id: branchId, area_id: areaId } },
        })
      )
      setEditAreaId(areaId)
      const nextEditArea = {
        name_en: area.name_en,
        name_km: area.name_km || '',
        service_charge:
          (area as any).service_charge_amount != null
            ? String((area as any).service_charge_amount)
            : area.service_charge_percentage != null
              ? String(area.service_charge_percentage)
              : '',
        minimum_spend: area.minimum_spend != null ? String(area.minimum_spend) : '',
        is_active: area.is_active ?? true,
      }
      setEditAreaForm(nextEditArea)
      setEditAreaInitialSnapshot(JSON.stringify(nextEditArea))
      setEditAreaErrors({})
      setIsEditAreaModalOpen(true)
    } catch {
      alert(language === 'km' ? 'មិនអាចទាញយកព័ត៌មានតំបន់បានទេ' : 'Failed to load dining area details')
    } finally {
      setIsSubmitting(false)
    }
  }

  // 4c. Save Edit Zone Form (Calls PATCH endpoint)
  const handleSaveEditArea = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editAreaId || !isUuid(businessId) || !isUuid(branchId)) return
    if (!editAreaForm.name_en.trim()) {
      setEditAreaErrors({ name_en: language === 'km' ? 'សូមបញ្ចូលឈ្មោះតំបន់' : 'Zone name is required' })
      return
    }

    setIsSubmitting(true)
    try {
      await updateAreaMutation.mutateAsync({
        areaId: editAreaId,
        payload: {
          name_en: editAreaForm.name_en.trim(),
          name_km: editAreaForm.name_km.trim() || editAreaForm.name_en.trim(),
          service_charge_amount: editAreaForm.service_charge ? Number(editAreaForm.service_charge) : null,
          minimum_spend: editAreaForm.minimum_spend ? Number(editAreaForm.minimum_spend) : null,
          is_active: editAreaForm.is_active,
        } as any,
      })
      setIsEditAreaModalOpen(false)
    } catch {
      alert(language === 'km' ? 'មិនអាចកែប្រែតំបន់បានទេ' : 'Failed to update dining area')
    } finally {
      setIsSubmitting(false)
    }
  }

  // 4d. Delete Zone (Calls DELETE endpoint)
  const handleDeleteArea = async () => {
    if (!activeZone || activeZone === 'all' || !isUuid(businessId) || !isUuid(branchId)) return
    setIsSubmitting(true)
    try {
      await deleteAreaMutation.mutateAsync(activeZone)
      setActiveZone('all')
      setIsDeleteAreaModalOpen(false)
    } catch {
      alert(language === 'km' ? 'មិនអាចលុបតំបន់បានទេ' : 'Failed to delete dining area')
    } finally {
      setIsSubmitting(false)
    }
  }

  // 4e. Reorder Zones (Calls PUT /reorder endpoint)
  const handleOpenReorderModal = (anchorRect?: AnchorRect | null) => {
    setReorderAnchorRect(anchorRect ?? null)
    setReorderList([...rawAreas])
    setIsReorderModalOpen(true)
  }

  const handleMoveArea = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= reorderList.length) return
    const updated = [...reorderList]
    const [moved] = updated.splice(index, 1)
    updated.splice(targetIndex, 0, moved)
    setReorderList(updated)
  }

  const handleSaveReorder = async () => {
    if (!isUuid(businessId) || !isUuid(branchId)) return
    setIsSubmitting(true)
    try {
      await reorderAreaMutation.mutateAsync({
        area_ids: reorderList.map((a) => a.id),
      })
      setIsReorderModalOpen(false)
    } catch {
      alert(language === 'km' ? 'មិនអាចតម្រៀបតំបន់បានទេ' : 'Failed to reorder dining areas')
    } finally {
      setIsSubmitting(false)
    }
  }

  // 5. Batch Generate Tables in Tenant DB
  const validateBatchForm = () => {
    const errs: Record<string, string> = {}
    const countNum = parseInt(batchCount, 10)
    if (!batchCount.trim() || isNaN(countNum) || countNum < 1 || countNum > 50) {
      errs.batchCount = language === 'km' ? 'សូមបញ្ចូលចំនួនតុ (១ - ៥០)' : 'Please enter table count (1 - 50)'
    }
    const capNum = parseInt(batchCapacity, 10)
    if (!batchCapacity.trim() || isNaN(capNum) || capNum < 1 || capNum > 50) {
      errs.batchCapacity = language === 'km' ? 'សូមបញ្ចូលចំនួនកៅអី (១ - ៥០)' : 'Please enter capacity (1 - 50)'
    }
    setBatchErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleGenerateBatch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateBatchForm()) return

    const countNum = parseInt(batchCount, 10)
    const capNum = parseInt(batchCapacity, 10)

    setIsSubmitting(true)
    try {
      if (isUuid(businessId) && isUuid(branchId)) {
        const maxTNumber = tables.reduce((max, t) => {
          const match = /^T-(\d+)$/i.exec((t.table_number || '').trim())
          if (!match) return max
          const n = parseInt(match[1], 10)
          return Number.isFinite(n) && n > max ? n : max
        }, 0)
        const start = maxTNumber + 1
        await batchCreateMutation.mutateAsync({
          prefix: 'T-',
          start_number: start,
          end_number: start + countNum - 1,
          min_capacity: 1,
          max_capacity: capNum,
          shape: 'rectangle',
          digits: 2,
          dining_area_id: isUuid(batchZoneId) ? batchZoneId : null,
        })
      }
      setBatchErrors({})
      setBatchCount('')
      setBatchCapacity('')
      setIsBatchModalOpen(false)
    } catch {
      alert('Failed to generate batch tables')
    } finally {
      setIsSubmitting(false)
    }
  }

  // 5b. Single Table Creation
  const handleOpenSingleTableModal = (anchorRect?: AnchorRect | null) => {
    setSingleTableAnchorRect(anchorRect ?? null)
    setSingleTableForm({
      table_number: '',
      capacity: '4',
      dining_area_id: activeZone !== 'all' ? activeZone : (zones[0]?.id || ''),
    })
    setSingleTableErrors({})
    setIsSingleTableModalOpen(true)
  }

  const handleCreateSingleTable = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!singleTableForm.table_number.trim()) {
      errs.table_number = language === 'km' ? 'សូមបញ្ចូលលេខតុ' : 'Please enter table number'
    }
    const capNum = parseInt(singleTableForm.capacity, 10)
    if (isNaN(capNum) || capNum < 1 || capNum > 100) {
      errs.capacity = language === 'km' ? 'ចំនួនកៅអីមិនត្រឹមត្រូវ (១ - ១០០)' : 'Invalid capacity (1 - 100)'
    }
    if (Object.keys(errs).length > 0) {
      setSingleTableErrors(errs)
      return
    }

    setIsSubmitting(true)
    try {
      if (isUuid(businessId) && isUuid(branchId)) {
        await createTableMutation.mutateAsync({
          table_number: singleTableForm.table_number.trim(),
          max_capacity: capNum,
          min_capacity: 1,
          dining_area_id: isUuid(singleTableForm.dining_area_id) ? singleTableForm.dining_area_id : null,
        })
      }
      setIsSingleTableModalOpen(false)
      setSingleTableForm({ table_number: '', capacity: '4', dining_area_id: '' })
      setSingleTableErrors({})
    } catch {
      alert(language === 'km' ? 'មិនអាចបង្កើតតុបានទេ' : 'Failed to create table')
    } finally {
      setIsSubmitting(false)
    }
  }

  // 5c. Edit Table & Inspect Details
  const handleOpenEditTable = (table: DiningTable, anchorRect?: AnchorRect | null) => {
    setEditTableAnchorRect(anchorRect ?? null)
    setInspectingTableId(table.id)
    const raw = rawTables.find((t) => t.id === table.id)
    const nextEditTable = {
      id: table.id,
      table_number: table.table_number,
      capacity: String(table.capacity),
      dining_area_id: table.zone_id && isUuid(table.zone_id) ? table.zone_id : '',
      is_active: raw?.is_active ?? true,
    }
    setEditTableForm(nextEditTable)
    setEditTableInitialSnapshot(JSON.stringify(nextEditTable))
    setEditTableErrors({})
    setIsEditTableModalOpen(true)
  }

  const handleUpdateTableSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!editTableForm.table_number.trim()) {
      errs.table_number = language === 'km' ? 'សូមបញ្ចូលលេខតុ' : 'Please enter table number'
    }
    const capNum = parseInt(editTableForm.capacity, 10)
    if (isNaN(capNum) || capNum < 1 || capNum > 100) {
      errs.capacity = language === 'km' ? 'ចំនួនកៅអីមិនត្រឹមត្រូវ (១ - ១០០)' : 'Invalid capacity (1 - 100)'
    }
    if (Object.keys(errs).length > 0) {
      setEditTableErrors(errs)
      return
    }

    setIsSubmitting(true)
    try {
      if (isUuid(businessId) && isUuid(branchId)) {
        await updateTableMutation.mutateAsync({
          tableId: editTableForm.id,
          payload: {
            table_number: editTableForm.table_number.trim(),
            max_capacity: capNum,
            dining_area_id: isUuid(editTableForm.dining_area_id) ? editTableForm.dining_area_id : null,
            is_active: editTableForm.is_active,
          },
        })
      }
      setIsEditTableModalOpen(false)
      setInspectingTableId(null)
    } catch {
      alert(language === 'km' ? 'មិនអាចកែប្រែតុបានទេ' : 'Failed to update table')
    } finally {
      setIsSubmitting(false)
    }
  }

  // 6. Download Table QR Batch ZIP Archive
  const handleDownloadBatchZip = async () => {
    setIsDownloadingZip(true)
    try {
      if (isUuid(businessId) && isUuid(branchId)) {
        const blob = await downloadQrZipMutation.mutateAsync()
        const downloadUrl = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = downloadUrl
        const branchCode = branchId ? branchId.slice(0, 8) : 'export'
        link.download = `table_qr_codes_${branchCode}.zip`

        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(downloadUrl)
      }
    } catch {
      alert(language === 'km' ? 'មិនអាចទាញយកឯកសារ ZIP បានទេ' : 'Failed to download QR ZIP archive')
    } finally {
      setIsDownloadingZip(false)
    }
  }

  // 7. Download Single Table QR Image (PNG/SVG) (GET /{table_id}/qr)
  const handleDownloadSingleQr = async (table: DiningTable, format: 'png' | 'svg' = 'png') => {
    if (!businessId || !branchId || !isUuid(table.id)) return
    setIsDownloadingSingleQr(true)
    try {
      const blob = await singleQrMutation.mutateAsync({
        tableId: table.id,
        format,
        download: true,
      })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const cleanNumber = table.table_number.replace(/[^a-zA-Z0-9_-]/g, '_')
      a.download = `table_${cleanNumber}_qr.${format}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch {
      alert(language === 'km' ? 'មិនអាចទាញយករូប QR បានទេ' : 'Failed to download table QR image')
    } finally {
      setIsDownloadingSingleQr(false)
    }
  }

  // 8. Regenerate / Rotate Single Table QR Code (POST /{table_id}/regenerate-qr)
  const handleConfirmRegenerateQr = async () => {
    if (!tableForRegen || !businessId || !branchId || !isUuid(tableForRegen.id)) return
    setIsRegenerating(true)
    try {
      const updatedQr = await regenQrMutation.mutateAsync(tableForRegen.id)
      if (selectedTableForPrint?.id === tableForRegen.id) {
        setSelectedTableForPrint({
          ...selectedTableForPrint,
          qr_token: updatedQr.qr_token,
        })
      }
      setIsRegenModalOpen(false)
      setTableForRegen(null)
      setRegenAnchorRect(null)
    } catch {
      alert(language === 'km' ? 'មិនអាចបង្កើតកូដសម្ងាត់ QR ថ្មីបានទេ' : 'Failed to regenerate table QR token')
    } finally {
      setIsRegenerating(false)
    }
  }

  const filteredTables = tables.filter((t) => activeZone === 'all' || t.zone_id === activeZone)

  return (
    <div className="space-y-6">
      {/* Primary Actions */}
      <div className="flex items-center justify-start gap-2 flex-wrap">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleDownloadBatchZip}
          disabled={isDownloadingZip || tables.length === 0}
          className="text-xs sm:text-sm font-semibold px-3.5 py-1.5 shadow-md shadow-zinc-900/10 hover:shadow-lg"
        >
          {isDownloadingZip ? (
            <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
          ) : (
            <Download className="w-3.5 h-3.5 mr-1.5" />
          )}
          {language === 'km' ? 'ទាញយក QR ZIP' : 'Download QR ZIP'}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={(e) => {
            setZoneAnchorRect(toAnchorRect(e.currentTarget))
            setIsZoneModalOpen(true)
          }}
          className="text-xs sm:text-sm font-semibold px-3.5 py-1.5 shadow-md shadow-zinc-900/10 hover:shadow-lg"
        >
          {language === 'km' ? '+ តំបន់' : '+ Area'}
        </Button>

        {rawAreas.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={(e) => handleOpenReorderModal(toAnchorRect(e.currentTarget))}
            className="text-xs sm:text-sm font-semibold px-3.5 py-1.5 shadow-md shadow-zinc-900/10 hover:shadow-lg"
          >
            <ReorderZonesBrandIcon className="w-4 h-4 mr-1.5 shrink-0" />
            {language === 'km' ? 'រៀបចំតំបន់' : 'Manage Areas'}
          </Button>
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={(e) => handleOpenSingleTableModal(toAnchorRect(e.currentTarget))}
          className="text-xs sm:text-sm font-semibold px-3.5 py-1.5 shadow-md shadow-zinc-900/10 hover:shadow-lg"
        >
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          {language === 'km' ? 'តុ' : 'Add Table'}
        </Button>

        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={(e) => {
            setBatchAnchorRect(toAnchorRect(e.currentTarget))
            setBatchErrors({})
            setIsBatchModalOpen(true)
          }}
          className="text-xs sm:text-sm font-semibold px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-950/25 hover:shadow-xl hover:shadow-emerald-950/30 transition-all"
        >
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          {language === 'km' ? 'បង្កើតជាក្រុម' : 'Batch Generate'}
        </Button>
      </div>

      {errorMessage && (
        <p className="text-xs font-medium text-red-500">
          {errorMessage}
        </p>
      )}

      {/* Zone Filter Tabs & Actions */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setActiveZone('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              activeZone === 'all'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                : 'border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
            }`}
          >
            {language === 'km' ? 'តំបន់ទាំងអស់' : 'All Zones'}
          </button>
          {zones.map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => setActiveZone(z.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                activeZone === z.id
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
              }`}
            >
              {language === 'km' ? z.name_km : z.name_en}
            </button>
          ))}
        </div>
      </div>

      {/* Tables Grid */}
      {isLoading ? (
        <div className="h-64 flex flex-col items-center justify-center">
          <EmenuLoader
            size="md"
            message={language === 'km' ? 'កំពុងទាញយកទិន្នន័យតុ...' : 'Loading tables...'}
          />
        </div>
      ) : filteredTables.length === 0 ? (
        <div className="min-h-[calc(100vh-280px)] min-h-[calc(100svh-280px)] flex items-center justify-center px-4 text-center">
          <p className="text-sm font-medium text-zinc-500">
            {language === 'km' ? 'មិនទាន់មានតុនៅក្នុងតំបន់នេះទេ' : 'No tables in this area yet'}
          </p>
        </div>
      ) : (

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-2.5">
          {filteredTables.map((tbl) => {
            const qr = qrCodes?.get(tbl.id)

            return (
              <div
                key={tbl.id}
                className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xs hover:shadow-xs transition-all duration-200 flex flex-col justify-between relative overflow-hidden group"
              >
                {/* 1. Card Top / Header */}
                <div className="px-2.5 py-1 border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/40 flex items-center justify-between">
                  <span className="text-xs font-black text-zinc-950 dark:text-zinc-50 font-mono tracking-tight">
                    {tbl.table_number}
                  </span>
                </div>

                {/* 2. Card Body: QR Code Display */}
                <div className="p-2 flex items-center justify-center">
                  {qr ? (
                    <img
                      src={qr.qr_base64}
                      alt={`QR for ${tbl.table_number}`}
                      className="w-full aspect-square object-contain rounded-xl bg-white p-1 shadow-2xs border border-zinc-200/80 dark:border-zinc-700/60"
                    />
                  ) : (
                    <div className="w-full aspect-square rounded-xl bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
                  )}
                </div>

                {/* 3. Card Footer Action Bar */}
                <div className="px-2 py-1 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-900/40">
                  <a
                    href={qr?.ordering_url}
                    aria-disabled={!qr}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:underline flex items-center gap-0.5 transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>{language === 'km' ? 'មើលមីនុយ' : 'Preview'}</span>
                  </a>

                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={(e) => handleOpenEditTable(tbl, toAnchorRect(e.currentTarget))}
                      title={language === 'km' ? 'កែប្រែតុ និងពិនិត្យលម្អិត' : 'Edit Table & Details'}
                      className="p-1 rounded-md text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect()
                        setPrintAnchorRect({
                          top: rect.top,
                          bottom: rect.bottom,
                          left: rect.left,
                          right: rect.right,
                        })
                        setSelectedTableForPrint(tbl)
                        setIsPrintModalOpen(true)
                      }}
                      title={language === 'km' ? 'បោះពុម្ព QR តុ' : 'Print QR Stand'}
                      className="p-1 rounded-md text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 transition-colors cursor-pointer"
                    >
                      <Printer className="w-3 h-3" />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect()
                        setRegenAnchorRect({
                          top: rect.top,
                          bottom: rect.bottom,
                          left: rect.left,
                          right: rect.right,
                        })
                        setTableForRegen(tbl)
                        setIsRegenModalOpen(true)
                      }}
                      title={language === 'km' ? 'បង្កើតកូដសម្ងាត់ QR ថ្មី' : 'Regenerate QR Token'}
                      className="p-1 rounded-md text-zinc-500 hover:bg-amber-100 hover:text-amber-700 dark:hover:bg-amber-950/40 dark:hover:text-amber-400 transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect()
                        setDeleteTableTarget({
                          table: tbl,
                          anchorRect: {
                            top: rect.top,
                            bottom: rect.bottom,
                            left: rect.left,
                            right: rect.right,
                          },
                        })
                      }}
                      title={language === 'km' ? 'លុបតុ' : 'Delete Table'}
                      className="p-1 rounded-md text-zinc-400 hover:bg-red-100 hover:text-red-700 dark:hover:bg-red-950/40 dark:hover:text-red-400 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal: Add Dining Area */}
      {isZoneModalOpen && (() => {
        const anchoredStyle = getAnchoredModalStyle(zoneAnchorRect, 384)
        return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            className={`fixed inset-0 ${anchoredStyle ? 'bg-black/15' : 'bg-black/50 backdrop-blur-sm modal-backdrop-animate'}`}
            onClick={() => setIsZoneModalOpen(false)}
          />
          <div style={anchoredStyle} className={`relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full p-6 sm:p-7 space-y-4 shadow-2xl modal-dialog-animate z-10 ${anchoredStyle ? '' : 'max-w-sm my-auto'}`}>
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h2 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50">
                {language === 'km' ? 'បន្ថែមតំបន់ / បន្ទប់' : 'Add Dining Area'}
              </h2>
              <button
                type="button"
                onClick={() => setIsZoneModalOpen(false)}
                aria-label="Close"
                className="p-2 rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateZone} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                  {language === 'km' ? 'ឈ្មោះជាភាសាអង់គ្លេស' : 'Name (English)'} *
                </label>
                <input
                  type="text"
                  required
                  placeholder={language === 'km' ? 'បញ្ចូលឈ្មោះតំបន់ជាភាសាអង់គ្លេស' : 'Enter zone name in English'}
                  value={zoneForm.name_en}
                  onChange={(e) => {
                    setZoneForm({ ...zoneForm, name_en: e.target.value })
                    if (zoneErrors.name_en) {
                      setZoneErrors((prev) => ({ ...prev, name_en: '' }))
                    }
                  }}
                  className={`w-full px-4 py-2.5 rounded-full border ${
                    zoneErrors.name_en ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-700'
                  } bg-transparent text-sm focus:outline-none focus:border-emerald-600`}
                />
                {zoneErrors.name_en && (
                  <p className="text-xs text-red-500 mt-1">{zoneErrors.name_en}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                  {language === 'km' ? 'ឈ្មោះជាភាសាខ្មែរ' : 'Name (Khmer)'}
                </label>
                <input
                  type="text"
                  placeholder={language === 'km' ? 'បញ្ចូលឈ្មោះតំបន់ជាភាសាខ្មែរ' : 'Enter zone name in Khmer'}
                  value={zoneForm.name_km}
                  onChange={(e) => setZoneForm({ ...zoneForm, name_km: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-transparent text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="pt-1">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                  {language === 'km' ? 'សេវាបន្ថែម ($)' : 'Service Charge ($)'}
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="999.99"
                  placeholder={language === 'km' ? 'បញ្ចូលថ្លៃសេវាបន្ថែម (USD)' : 'Enter service charge amount (USD)'}
                  value={zoneForm.service_charge}
                  onChange={(e) => setZoneForm({ ...zoneForm, service_charge: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-transparent text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsZoneModalOpen(false)}
                >
                  {language === 'km' ? 'បោះបង់' : 'Cancel'}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={isSubmitting}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : language === 'km' ? 'រក្សាទុក' : 'Save Area'}
                </Button>
              </div>
            </form>
          </div>
        </div>
        )
      })()}

      {/* Modal: Edit Dining Area (PATCH /{area_id}) */}
      {isEditAreaModalOpen && (() => {
        const anchoredStyle = getAnchoredModalStyle(editAreaAnchorRect, 384)
        return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            className={`fixed inset-0 ${anchoredStyle ? 'bg-black/15' : 'bg-black/50 backdrop-blur-sm modal-backdrop-animate'}`}
            onClick={() => setIsEditAreaModalOpen(false)}
          />
          <div style={anchoredStyle} className={`relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full p-6 sm:p-7 space-y-4 shadow-2xl modal-dialog-animate z-10 ${anchoredStyle ? '' : 'max-w-sm my-auto'}`}>
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h2 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50">
                {language === 'km' ? 'កែប្រែតំបន់ / បន្ទប់' : 'Edit Dining Area'}
              </h2>
              <button
                type="button"
                onClick={() => setIsEditAreaModalOpen(false)}
                aria-label="Close"
                className="p-2 rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditArea} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                  {language === 'km' ? 'ឈ្មោះជាភាសាអង់គ្លេស' : 'Name (English)'} *
                </label>
                <input
                  type="text"
                  required
                  placeholder={language === 'km' ? 'បញ្ចូលឈ្មោះតំបន់ជាភាសាអង់គ្លេស' : 'Enter zone name in English'}
                  value={editAreaForm.name_en}
                  onChange={(e) => {
                    setEditAreaForm({ ...editAreaForm, name_en: e.target.value })
                    if (editAreaErrors.name_en) {
                      setEditAreaErrors((prev) => ({ ...prev, name_en: '' }))
                    }
                  }}
                  className={`w-full px-4 py-2.5 rounded-full border ${
                    editAreaErrors.name_en ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-700'
                  } bg-transparent text-sm focus:outline-none focus:border-emerald-600`}
                />
                {editAreaErrors.name_en && (
                  <p className="text-xs text-red-500 mt-1">{editAreaErrors.name_en}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                  {language === 'km' ? 'ឈ្មោះជាភាសាខ្មែរ' : 'Name (Khmer)'}
                </label>
                <input
                  type="text"
                  placeholder={language === 'km' ? 'បញ្ចូលឈ្មោះតំបន់ជាភាសាខ្មែរ' : 'Enter zone name in Khmer'}
                  value={editAreaForm.name_km}
                  onChange={(e) => setEditAreaForm({ ...editAreaForm, name_km: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-transparent text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="pt-1">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                  {language === 'km' ? 'សេវាបន្ថែម ($)' : 'Service Charge ($)'}
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="999.99"
                  placeholder={language === 'km' ? 'បញ្ចូលថ្លៃសេវាបន្ថែម (USD)' : 'Enter service charge amount (USD)'}
                  value={editAreaForm.service_charge}
                  onChange={(e) => setEditAreaForm({ ...editAreaForm, service_charge: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-transparent text-sm focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="pt-2 flex items-center justify-between">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editAreaForm.is_active}
                    onChange={(e) => setEditAreaForm({ ...editAreaForm, is_active: e.target.checked })}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-zinc-300 dark:border-zinc-700"
                  />
                  <span>{language === 'km' ? 'ដំណើរការ (Active)' : 'Active / Visible'}</span>
                </label>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditAreaModalOpen(false)}
                >
                  {language === 'km' ? 'បោះបង់' : 'Cancel'}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={
                    isSubmitting ||
                    JSON.stringify({
                      ...editAreaForm,
                      name_en: editAreaForm.name_en.trim(),
                      name_km: editAreaForm.name_km.trim(),
                      service_charge: editAreaForm.service_charge.trim(),
                      minimum_spend: editAreaForm.minimum_spend.trim(),
                    }) === editAreaInitialSnapshot
                  }
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : language === 'km' ? 'រក្សាទុក' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </div>
        </div>
        )
      })()}

      {/* Compact Anchored Confirmation Popup: Delete Table */}
      {deleteTableTarget && (() => {
        const anchoredStyle = getAnchoredModalStyle(deleteTableTarget.anchorRect, 290)
        return (
          <div className="fixed inset-0 z-50">
            <div
              className="fixed inset-0 bg-black/15 transition-opacity"
              onClick={() => !isDeletingTable && setDeleteTableTarget(null)}
            />
            <div
              style={anchoredStyle}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-3.5 space-y-3 shadow-xl shadow-zinc-900/15 dark:shadow-black/50 modal-dialog-animate z-10"
            >
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                <DeleteBrandIcon />
                <span className="truncate">
                  {language === 'km'
                    ? `លុបតុ "${deleteTableTarget.table.table_number}"?`
                    : `Delete table "${deleteTableTarget.table.table_number}"?`}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isDeletingTable}
                  onClick={() => setDeleteTableTarget(null)}
                  className="rounded-full text-xs px-3 py-1.5"
                >
                  {language === 'km' ? 'បោះបង់' : 'Cancel'}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={isDeletingTable}
                  onClick={handleConfirmDeleteTable}
                  className="rounded-full text-xs px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white shadow-sm shadow-red-950/20"
                >
                  {isDeletingTable ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : language === 'km' ? (
                    'លុប'
                  ) : (
                    'Delete'
                  )}
                </Button>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Modal: Delete Dining Area Confirmation (DELETE /{area_id}) */}
      {isDeleteAreaModalOpen && (() => {
        const anchoredStyle = getAnchoredModalStyle(deleteAreaAnchorRect, 320)
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className={`fixed inset-0 transition-opacity ${anchoredStyle ? 'bg-black/15' : 'bg-black/50 backdrop-blur-sm modal-backdrop-animate'}`}
              onClick={() => {
                setIsDeleteAreaModalOpen(false)
                setDeleteAreaAnchorRect(null)
              }}
            />
            <div
              style={anchoredStyle}
              className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl max-w-sm w-full p-4 space-y-3 shadow-xl shadow-zinc-900/15 dark:shadow-black/50 modal-dialog-animate z-10"
            >
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                <DeleteBrandIcon />
                <span>{language === 'km' ? 'លុបតំបន់នេះមែនទេ?' : 'Delete this dining area?'}</span>
              </div>

              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsDeleteAreaModalOpen(false)
                    setDeleteAreaAnchorRect(null)
                  }}
                  className="rounded-full text-xs px-3 py-1.5"
                >
                  {language === 'km' ? 'បោះបង់' : 'Cancel'}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={isSubmitting}
                  onClick={handleDeleteArea}
                  className="rounded-full text-xs px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white shadow-sm shadow-red-950/20"
                >
                  {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : language === 'km' ? 'លុប' : 'Delete'}
                </Button>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Modal: Reorder Dining Areas (PUT /reorder) */}
      {isReorderModalOpen && (() => {
        const anchoredStyle = getAnchoredModalStyle(reorderAnchorRect, 448)
        return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            className={`fixed inset-0 ${anchoredStyle ? 'bg-black/15' : 'bg-black/50 backdrop-blur-sm modal-backdrop-animate'}`}
            onClick={() => setIsReorderModalOpen(false)}
          />
          <div style={anchoredStyle} className={`relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full p-6 sm:p-7 space-y-4 shadow-2xl modal-dialog-animate z-10 ${anchoredStyle ? '' : 'max-w-md my-auto'}`}>
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div className="flex items-start gap-2.5">
                <ReorderZonesBrandIcon className="w-7 h-7 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50 leading-tight">
                    <span>{language === 'km' ? 'រៀបលំដាប់តំបន់' : 'Reorder Dining Areas'}</span>
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {language === 'km'
                      ? 'ចុចព្រួញឡើងលើ/ចុះក្រោមដើម្បីតម្រៀបលំដាប់តំបន់តុ'
                      : 'Use the up/down arrows to adjust the display order'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsReorderModalOpen(false)}
                aria-label="Close"
                className="p-2 rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {reorderList.map((area, idx) => (
                <div
                  key={area.id}
                  className="flex items-center justify-between p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                        {language === 'km' ? area.name_km || area.name_en : area.name_en}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        {area.name_en}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        const rect = toAnchorRect(e.currentTarget)
                        setIsReorderModalOpen(false)
                        handleOpenEditArea(area.id, rect)
                      }}
                      title={language === 'km' ? 'កែប្រែ' : 'Edit'}
                      aria-label="Edit Area"
                      className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect()
                        setDeleteAreaAnchorRect({
                          top: rect.top,
                          bottom: rect.bottom,
                          left: rect.left,
                          right: rect.right,
                        })
                        setActiveZone(area.id)
                        setIsReorderModalOpen(false)
                        setIsDeleteAreaModalOpen(true)
                      }}
                      title={language === 'km' ? 'លុប' : 'Delete'}
                      aria-label="Delete Area"
                      className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveArea(idx, 'up')}
                      aria-label="Move Up"
                      className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === reorderList.length - 1}
                      onClick={() => handleMoveArea(idx, 'down')}
                      aria-label="Move Down"
                      className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-zinc-100 dark:border-zinc-800">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsReorderModalOpen(false)}
              >
                {language === 'km' ? 'បោះបង់' : 'Cancel'}
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={
                  isSubmitting ||
                  reorderList.map((a) => a.id).join(',') === rawAreas.map((a) => a.id).join(',')
                }
                onClick={handleSaveReorder}
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : language === 'km' ? 'រក្សាទុកលំដាប់' : 'Save Order'}
              </Button>
            </div>
          </div>
        </div>
        )
      })()}

      {/* Modal: Batch Generate Tables */}
      {isBatchModalOpen && (() => {
        const anchoredStyle = getAnchoredModalStyle(batchAnchorRect, 448)
        return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            className={`fixed inset-0 ${anchoredStyle ? 'bg-black/15' : 'bg-black/50 backdrop-blur-sm modal-backdrop-animate'}`}
            onClick={() => setIsBatchModalOpen(false)}
          />
          <div style={anchoredStyle} className={`relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full p-6 sm:p-7 space-y-4 shadow-2xl modal-dialog-animate z-10 ${anchoredStyle ? '' : 'max-w-md my-auto'}`}>
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h2 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50">
                {language === 'km' ? 'បង្កើតតុជាក្រុម' : 'Batch Generate Tables'}
              </h2>
              <button
                type="button"
                onClick={() => setIsBatchModalOpen(false)}
                aria-label="Close"
                className="p-2 rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGenerateBatch} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                  {language === 'km' ? 'តំបន់' : 'Dining Area / Zone'}
                </label>
                <Select
                  value={batchZoneId}
                  onChange={setBatchZoneId}
                  size="md"
                  className="w-full"
                  triggerClassName="px-4 py-2.5 rounded-full"
                  ariaLabel={language === 'km' ? 'តំបន់' : 'Dining Area / Zone'}
                  options={zones.map((z) => ({
                    value: z.id,
                    label: language === 'km' ? z.name_km : z.name_en,
                  }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                    {language === 'km' ? 'ចំនួនតុ' : 'Count'}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    placeholder={language === 'km' ? 'បញ្ចូលចំនួនតុដែលត្រូវបង្កើត' : 'Enter number of tables to create'}
                    value={batchCount}
                    onKeyDown={(e) => {
                      if (
                        !/[0-9]/.test(e.key) &&
                        !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'].includes(e.key)
                      ) {
                        e.preventDefault()
                      }
                    }}
                    onChange={(e) => {
                      const numericVal = e.target.value.replace(/[^0-9]/g, '')
                      setBatchCount(numericVal)
                      if (batchErrors.batchCount) {
                        setBatchErrors((prev) => ({ ...prev, batchCount: '' }))
                      }
                    }}
                    className={`w-full px-4 py-2.5 rounded-full border ${
                      batchErrors.batchCount ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-700'
                    } bg-transparent text-sm focus:outline-none focus:border-emerald-600 transition-all`}
                  />
                  {batchErrors.batchCount && (
                    <p className="text-xs text-red-500 mt-1">{batchErrors.batchCount}</p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                    {language === 'km' ? 'ចំនួនកៅអី' : 'Capacity'}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    placeholder={language === 'km' ? 'បញ្ចូលចំនួនកៅអីអង្គុយ' : 'Enter seating capacity'}
                    value={batchCapacity}
                    onKeyDown={(e) => {
                      if (
                        !/[0-9]/.test(e.key) &&
                        !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'].includes(e.key)
                      ) {
                        e.preventDefault()
                      }
                    }}
                    onChange={(e) => {
                      const numericVal = e.target.value.replace(/[^0-9]/g, '')
                      setBatchCapacity(numericVal)
                      if (batchErrors.batchCapacity) {
                        setBatchErrors((prev) => ({ ...prev, batchCapacity: '' }))
                      }
                    }}
                    className={`w-full px-4 py-2.5 rounded-full border ${
                      batchErrors.batchCapacity ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-700'
                    } bg-transparent text-sm focus:outline-none focus:border-emerald-600 transition-all`}
                  />
                  {batchErrors.batchCapacity && (
                    <p className="text-xs text-red-500 mt-1">{batchErrors.batchCapacity}</p>
                  )}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsBatchModalOpen(false)}
                >
                  {language === 'km' ? 'បោះបង់' : 'Cancel'}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={isSubmitting}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    language === 'km' ? 'បង្កើតតុ' : 'Generate Tables'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
        )
      })()}

      {/* Modal: Single Table QR Stand Print View */}
      {isPrintModalOpen && selectedTableForPrint && (() => {
        const anchoredStyle = printAnchorRect
          ? getAnchoredModalStyle(printAnchorRect, 400, { estimatedHeight: 500 })
          : undefined
        const closePrintModal = () => {
          setIsPrintModalOpen(false)
          setPrintAnchorRect(null)
        }
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div
              className={`fixed inset-0 transition-opacity ${anchoredStyle ? 'bg-black/15' : 'bg-black/50 backdrop-blur-sm modal-backdrop-animate'}`}
              onClick={closePrintModal}
            />
            <div
              style={anchoredStyle}
              className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-[400px] p-5 sm:p-6 text-center space-y-4 shadow-2xl shadow-zinc-900/15 dark:shadow-black/50 modal-dialog-animate z-10"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
                <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
                  {language === 'km' ? 'បោះពុម្ព QR តុ' : 'Print Table QR Stand'}
                </h3>
                <button
                  type="button"
                  onClick={closePrintModal}
                  aria-label="Close"
                  className="p-2 rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

            {(() => {
              const activeBiz = businesses.find((b: any) => b.id === businessId) || businesses[0]
              const storeLogo = activeBiz?.logo_url || localStorage.getItem('emenu_business_logo')
              const storeTitle =
                (language === 'km' && activeBiz?.name_km) ||
                activeBiz?.name_en ||
                localStorage.getItem('emenu_business_name_en') ||
                ''

              return (
                <div
                  className={`relative px-6 pb-6 rounded-3xl border-2 border-emerald-600 bg-white text-zinc-900 space-y-3 shadow-md shadow-emerald-950/10 ${
                    storeLogo ? 'mt-8 pt-10' : 'pt-6'
                  }`}
                >
                  {storeLogo && (
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-white px-2">
                      <span className="w-6 border-t-2 border-dashed border-emerald-600" />
                      <img
                        src={storeLogo}
                        alt={storeTitle || 'Store Logo'}
                        className="w-14 h-14 rounded-full object-cover border-2 border-emerald-500 p-0.5 bg-white shadow-xs shrink-0"
                      />
                      <span className="w-6 border-t-2 border-dashed border-emerald-600" />
                    </div>
                  )}
                  {storeTitle && (
                    <p className="text-sm font-extrabold text-zinc-900 tracking-tight">
                      {storeTitle}
                    </p>
                  )}
                  <div className="flex justify-center">
                    <img
                      src={qrCodes?.get(selectedTableForPrint.id)?.qr_base64}
                      alt="QR Code"
                      className="w-40 h-40"
                    />
                  </div>
                  <div>
                    <p className="text-2xl font-black font-mono tracking-tight">
                      Table {selectedTableForPrint.table_number}
                    </p>
                    <p className="text-sm sm:text-base uppercase tracking-widest text-emerald-600 font-extrabold mt-1">
                      Scan to Order
                    </p>
                  </div>
                </div>
              )
            })()}

            <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isDownloadingSingleQr}
                  onClick={() => handleDownloadSingleQr(selectedTableForPrint, 'png')}
                  className="text-xs h-8 px-2.5"
                  title="Download PNG image"
                >
                  {isDownloadingSingleQr ? (
                    <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5 mr-1" />
                  )}
                  PNG
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect()
                    setRegenAnchorRect({
                      top: rect.top,
                      bottom: rect.bottom,
                      left: rect.left,
                      right: rect.right,
                    })
                    setTableForRegen(selectedTableForPrint)
                    setIsRegenModalOpen(true)
                  }}
                  className="text-xs h-8 px-2.5 text-amber-600 hover:text-amber-700 hover:border-amber-300 dark:text-amber-400 dark:hover:border-amber-800"
                  title={language === 'km' ? 'បង្កើតកូដសម្ងាត់ថ្មី' : 'Regenerate token'}
                >
                  <RefreshCw className="w-3.5 h-3.5 mr-1" />
                  {language === 'km' ? 'កូដថ្មី' : 'Regen'}
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => window.print()}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <Printer className="w-4 h-4 mr-1.5" />
                  {language === 'km' ? 'បោះពុម្ព' : 'Print'}
                </Button>
              </div>
            </div>
          </div>
        </div>
        )
      })()}

      {/* Modal: Regenerate Table QR Confirmation (POST /{table_id}/regenerate-qr) */}
      {isRegenModalOpen && tableForRegen && (() => {
        const anchoredStyle = getAnchoredModalStyle(regenAnchorRect, 360)
        const closeRegen = () => {
          setIsRegenModalOpen(false)
          setRegenAnchorRect(null)
        }
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div
              className={`fixed inset-0 transition-opacity ${anchoredStyle ? 'bg-black/15' : 'bg-black/50 backdrop-blur-sm modal-backdrop-animate'}`}
              onClick={closeRegen}
            />
            <div
              style={anchoredStyle}
              className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-sm w-full p-5 sm:p-6 space-y-4 shadow-2xl shadow-zinc-900/15 dark:shadow-black/50 modal-dialog-animate z-10"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
                <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2.5">
                  <RegenQrBrandIcon />
                  <span>{language === 'km' ? 'បង្កើត QR សម្ងាត់ថ្មី' : 'Regenerate Table QR'}</span>
                </h2>
                <button
                  type="button"
                  onClick={closeRegen}
                  aria-label="Close"
                  className="p-2 rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed text-left">
                <p>
                  {language === 'km'
                    ? `តើអ្នកប្រាកដជាចង់បង្កើតកូដសម្ងាត់ QR ថ្មីសម្រាប់តុ ${tableForRegen.table_number} ទេ?`
                    : `Are you sure you want to regenerate the QR security token for Table ${tableForRegen.table_number}?`}
                </p>
                <p className="text-amber-700 dark:text-amber-400 text-xs leading-relaxed">
                  ⚠️ {language === 'km'
                    ? 'ស្ទីគ័រ QR ចាស់ដែលបិទលើតុកំពុងប្រើប្រាស់ នឹងឈប់ដំណើរការភ្លាមៗ។ អ្នកនឹងត្រូវបោះពុម្ពស្ទីគ័រ QR ថ្មីនេះដើម្បីបិទលើតុជំនួស។'
                    : 'The existing printed QR sticker on this table will stop working immediately. You will need to print and place the newly generated QR code.'}
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={closeRegen}
                >
                  {language === 'km' ? 'បោះបង់' : 'Cancel'}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={isRegenerating}
                  onClick={handleConfirmRegenerateQr}
                  className="bg-amber-600 hover:bg-amber-700 text-white"
                >
                  {isRegenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : language === 'km' ? 'បង្កើតកូដថ្មី' : 'Regenerate Now'}
                </Button>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Modal: Create Single Table */}
      {isSingleTableModalOpen && (() => {
        const anchoredStyle = getAnchoredModalStyle(singleTableAnchorRect, 384)
        return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            className={`fixed inset-0 ${anchoredStyle ? 'bg-black/15' : 'bg-black/50 backdrop-blur-sm modal-backdrop-animate'}`}
            onClick={() => setIsSingleTableModalOpen(false)}
          />
          <div style={anchoredStyle} className={`relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full p-6 sm:p-7 space-y-4 shadow-2xl modal-dialog-animate z-10 ${anchoredStyle ? '' : 'max-w-sm my-auto'}`}>
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <Plus className="w-5 h-5 text-emerald-600" />
                <span>{language === 'km' ? 'បន្ថែមតុថ្មី' : 'Add Single Table'}</span>
              </h2>
              <button
                type="button"
                onClick={() => setIsSingleTableModalOpen(false)}
                aria-label="Close"
                className="p-2 rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSingleTable} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                  {language === 'km' ? 'លេខតុ' : 'Table Number'} *
                </label>
                <input
                  type="text"
                  required
                  placeholder={language === 'km' ? 'បញ្ចូលលេខ ឬឈ្មោះតុ' : 'Enter table number or label'}
                  value={singleTableForm.table_number}
                  onChange={(e) => {
                    setSingleTableForm({ ...singleTableForm, table_number: e.target.value })
                    if (singleTableErrors.table_number) {
                      setSingleTableErrors((prev) => ({ ...prev, table_number: '' }))
                    }
                  }}
                  className={`w-full px-4 py-2.5 rounded-full border ${
                    singleTableErrors.table_number ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-700'
                  } bg-transparent text-sm focus:outline-none focus:border-emerald-600 transition-all`}
                />
                {singleTableErrors.table_number && (
                  <p className="text-xs text-red-500 mt-1">{singleTableErrors.table_number}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                  {language === 'km' ? 'ចំនួនកៅអី' : 'Seating Capacity'}
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  required
                  placeholder={language === 'km' ? 'បញ្ចូលចំនួនកៅអីអង្គុយ' : 'Enter seating capacity'}
                  value={singleTableForm.capacity}
                  onChange={(e) => {
                    setSingleTableForm({ ...singleTableForm, capacity: e.target.value })
                    if (singleTableErrors.capacity) {
                      setSingleTableErrors((prev) => ({ ...prev, capacity: '' }))
                    }
                  }}
                  className={`w-full px-4 py-2.5 rounded-full border ${
                    singleTableErrors.capacity ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-700'
                  } bg-transparent text-sm focus:outline-none focus:border-emerald-600 transition-all`}
                />
                {singleTableErrors.capacity && (
                  <p className="text-xs text-red-500 mt-1">{singleTableErrors.capacity}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                  {language === 'km' ? 'តំបន់' : 'Dining Area / Zone'}
                </label>
                <Select
                  value={singleTableForm.dining_area_id}
                  onChange={(val) => setSingleTableForm({ ...singleTableForm, dining_area_id: val })}
                  size="md"
                  className="w-full"
                  triggerClassName="px-4 py-2.5 rounded-full"
                  ariaLabel={language === 'km' ? 'តំបន់' : 'Dining Area / Zone'}
                  options={[
                    { value: '', label: language === 'km' ? 'គ្មានតំបន់ (ចម្បង)' : 'No Area (General)' },
                    ...zones.map((z) => ({
                      value: z.id,
                      label: language === 'km' ? z.name_km : z.name_en,
                    })),
                  ]}
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsSingleTableModalOpen(false)}
                >
                  {language === 'km' ? 'បោះបង់' : 'Cancel'}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={isSubmitting}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    language === 'km' ? 'បង្កើតតុ' : 'Create Table'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
        )
      })()}

      {/* Modal: Edit Table & Inspect Details */}
      {isEditTableModalOpen && (() => {
        const anchoredStyle = getAnchoredModalStyle(editTableAnchorRect, 384)
        return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            className={`fixed inset-0 ${anchoredStyle ? 'bg-black/15' : 'bg-black/50 backdrop-blur-sm modal-backdrop-animate'}`}
            onClick={() => {
              setIsEditTableModalOpen(false)
              setInspectingTableId(null)
            }}
          />
          <div style={anchoredStyle} className={`relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full p-6 sm:p-7 space-y-4 shadow-2xl modal-dialog-animate z-10 ${anchoredStyle ? '' : 'max-w-sm my-auto'}`}>
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <Pencil className="w-5 h-5 text-emerald-600" />
                <span>{language === 'km' ? 'កែប្រែតុ' : 'Edit Table & Details'}</span>
              </h2>
              <button
                type="button"
                onClick={() => {
                  setIsEditTableModalOpen(false)
                  setInspectingTableId(null)
                }}
                aria-label="Close"
                className="p-2 rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Live table detail inspector summary */}
            {isLoadingTableDetail ? (
              <div className="py-2 flex items-center justify-center gap-2 text-xs text-zinc-500">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{language === 'km' ? 'កំពុងពិនិត្យទិន្នន័យ...' : 'Loading details...'}</span>
              </div>
            ) : tableDetail?.name ? (
              <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-700/60 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">{language === 'km' ? 'ឈ្មោះ' : 'Name'}:</span>
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    {tableDetail.name}
                  </span>
                </div>
              </div>
            ) : null}

            <form onSubmit={handleUpdateTableSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                  {language === 'km' ? 'លេខតុ' : 'Table Number'} *
                </label>
                <input
                  type="text"
                  required
                  placeholder={language === 'km' ? 'បញ្ចូលលេខ ឬឈ្មោះតុ' : 'Enter table number or label'}
                  value={editTableForm.table_number}
                  onChange={(e) => {
                    setEditTableForm({ ...editTableForm, table_number: e.target.value })
                    if (editTableErrors.table_number) {
                      setEditTableErrors((prev) => ({ ...prev, table_number: '' }))
                    }
                  }}
                  className={`w-full px-4 py-2.5 rounded-full border ${
                    editTableErrors.table_number ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-700'
                  } bg-transparent text-sm focus:outline-none focus:border-emerald-600 transition-all`}
                />
                {editTableErrors.table_number && (
                  <p className="text-xs text-red-500 mt-1">{editTableErrors.table_number}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                  {language === 'km' ? 'ចំនួនកៅអី' : 'Seating Capacity'}
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  required
                  placeholder={language === 'km' ? 'បញ្ចូលចំនួនកៅអីអង្គុយ' : 'Enter seating capacity'}
                  value={editTableForm.capacity}
                  onChange={(e) => {
                    setEditTableForm({ ...editTableForm, capacity: e.target.value })
                    if (editTableErrors.capacity) {
                      setEditTableErrors((prev) => ({ ...prev, capacity: '' }))
                    }
                  }}
                  className={`w-full px-4 py-2.5 rounded-full border ${
                    editTableErrors.capacity ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-700'
                  } bg-transparent text-sm focus:outline-none focus:border-emerald-600 transition-all`}
                />
                {editTableErrors.capacity && (
                  <p className="text-xs text-red-500 mt-1">{editTableErrors.capacity}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                  {language === 'km' ? 'តំបន់' : 'Dining Area / Zone'}
                </label>
                <Select
                  value={editTableForm.dining_area_id}
                  onChange={(val) => setEditTableForm({ ...editTableForm, dining_area_id: val })}
                  size="md"
                  className="w-full"
                  triggerClassName="px-4 py-2.5 rounded-full"
                  ariaLabel={language === 'km' ? 'តំបន់' : 'Dining Area / Zone'}
                  options={[
                    { value: '', label: language === 'km' ? 'គ្មានតំបន់ (ចម្បង)' : 'No Area (General)' },
                    ...zones.map((z) => ({
                      value: z.id,
                      label: language === 'km' ? z.name_km : z.name_en,
                    })),
                  ]}
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="table_is_active"
                  checked={editTableForm.is_active}
                  onChange={(e) => setEditTableForm({ ...editTableForm, is_active: e.target.checked })}
                  className="rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <label htmlFor="table_is_active" className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  {language === 'km' ? 'បើកដំណើរការតុនេះ' : 'Active (Available for seating)'}
                </label>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsEditTableModalOpen(false)
                    setInspectingTableId(null)
                  }}
                >
                  {language === 'km' ? 'បោះបង់' : 'Cancel'}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={
                    isSubmitting ||
                    JSON.stringify({
                      ...editTableForm,
                      table_number: editTableForm.table_number.trim(),
                      capacity: String(parseInt(editTableForm.capacity, 10) || editTableForm.capacity),
                    }) === editTableInitialSnapshot
                  }
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    language === 'km' ? 'រក្សាទុក' : 'Save Changes'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
        )
      })()}
    </div>
  )
}
