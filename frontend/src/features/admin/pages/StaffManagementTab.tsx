import { useState, useEffect, useMemo, type FC } from 'react'
import {
  Plus,
  X,
  Eye,
  EyeOff,
  Camera,
  Loader2,
  Search,
  MoreHorizontal,
} from '@/components/ui/BrandIcons'
import { useQueryClient } from '@tanstack/react-query'
import { useLanguageStore } from '@/stores/useLanguageStore'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import {
  useCurrentUser,
  useStaffMembers,
  useInviteStaffMember,
  useSendStaffInvitation,
  useUpdateStaffMember,
  useRevokeStaffMember,
  type InviteResponse,
} from '../hooks/useStaffQueries'
import {
  getAnchoredModalStyle,
  toAnchorRect,
  type AnchorRect,
} from '../components/staff/StaffMemberDetailModal'
import { StaffInvitationSuccessModal } from '../components/staff/StaffInvitationSuccessModal'
import { useUploadMedia } from '../hooks/useMediaQueries'
import { useBusinesses, useBranches } from '../hooks/useTenantQueries'
import type { StaffMember, StaffPosPermissions } from '../types/admin.types'
import { EmenuLoader } from '@/components/ui/EmenuLoader'
import type { components } from '@/types/api'
import { isUuid } from '@/lib/utils'
import { getApiErrorMessage } from '@/lib/api-error'

const STAFF_COL_WIDTHS_KEY = 'emenu_staff_col_widths'

type StaffColKey = 'staff' | 'email' | 'phone' | 'branch' | 'pin' | 'actions'
type StaffFilterColKey = Exclude<StaffColKey, 'actions'>

const DEFAULT_STAFF_COL_WIDTHS: Record<StaffColKey, number> = {
  staff: 250,
  email: 270,
  phone: 150,
  branch: 170,
  pin: 120,
  actions: 96,
}

const MIN_STAFF_COL_WIDTHS: Record<StaffColKey, number> = {
  staff: 150,
  email: 130,
  phone: 100,
  branch: 100,
  pin: 90,
  actions: 72,
}

const ColumnFilterBrandIcon: FC<{ active?: boolean; className?: string }> = ({
  active = false,
  className = 'w-3.5 h-3.5',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 5.5h16l-6 7.1v5.1l-4 2v-7.1L4 5.5Z"
      className={
        active
          ? 'fill-emerald-500/25 stroke-emerald-600 dark:stroke-emerald-400'
          : 'fill-current/10 stroke-current'
      }
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
)

/** The UI offers CHEF, which the backend models as the KITCHEN role. */
const toStaffRole = (role: StaffMember['role']): components['schemas']['StaffRole'] =>
  role === 'CHEF' ? 'kitchen' : (role.toLowerCase() as components['schemas']['StaffRole'])

interface BranchOption {
  id: string
  name_en: string
  name_km: string
}

/** Custom emerald-branded icon for the POS Order Permissions modal header and menu action. */
const PosPermissionsBrandIcon: FC<{ className?: string }> = ({
  className = 'w-6 h-6 shrink-0',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    {/* Shield / POS Ticket Guard */}
    <path
      d="M12 3.2L5.2 5.9v5.4c0 4.3 2.9 8.1 6.8 9.5 3.9-1.4 6.8-5.2 6.8-9.5V5.9L12 3.2z"
      className="fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    {/* Checkmark inside Shield */}
    <path
      d="M9.1 12.1l2 2 3.9-4.1"
      className="stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Brand Control Dot */}
    <circle
      cx="17.8"
      cy="6.2"
      r="2"
      className="fill-emerald-500 stroke-white dark:stroke-zinc-950"
      strokeWidth="1.2"
    />
  </svg>
)

/** Custom emerald-branded icon for Edit Staff modal header and menu action. */
const EditStaffBrandIcon: FC<{ className?: string }> = ({
  className = 'w-6 h-6 shrink-0',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4.5 16.2L15.1 5.6a2.1 2.1 0 0 1 3 3L7.5 19.2 4 20l.5-3.8z"
      className="fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M13.2 7.5l3.3 3.3"
      className="stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <circle
      cx="18.6"
      cy="17.8"
      r="2"
      className="fill-emerald-500 stroke-white dark:stroke-zinc-950"
      strokeWidth="1.2"
    />
  </svg>
)

/** Custom emerald-branded icon for Set / Reset POS PIN modal header and menu action. */
const SetPinBrandIcon: FC<{ className?: string }> = ({
  className = 'w-6 h-6 shrink-0',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect
      x="3.5"
      y="5.5"
      width="17"
      height="13"
      rx="3.5"
      className="fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.6"
    />
    <circle cx="7.8" cy="12" r="1.15" className="fill-emerald-600 dark:fill-emerald-400" />
    <circle cx="10.6" cy="12" r="1.15" className="fill-emerald-600 dark:fill-emerald-400" />
    <circle cx="13.4" cy="12" r="1.15" className="fill-emerald-600 dark:fill-emerald-400" />
    <circle cx="16.2" cy="12" r="1.15" className="fill-emerald-600 dark:fill-emerald-400" />
    <circle
      cx="18.4"
      cy="6.2"
      r="2"
      className="fill-emerald-500 stroke-white dark:stroke-zinc-950"
      strokeWidth="1.2"
    />
  </svg>
)

/** Custom emerald-branded icon for Resend Invite menu action. */
const ResendInviteBrandIcon: FC<{ className?: string }> = ({
  className = 'w-[18px] h-[18px] shrink-0',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M20.2 4.5L3.8 11.1c-.7.3-.7 1.3.1 1.6l5.4 2 2 5.4c.3.8 1.3.8 1.6.1l7.3-15.7z"
      className="fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M9.3 14.7L19.8 4.8"
      className="stroke-emerald-600 dark:stroke-emerald-400"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <circle
      cx="6"
      cy="6.2"
      r="1.9"
      className="fill-emerald-500 stroke-white dark:stroke-zinc-950"
      strokeWidth="1.2"
    />
  </svg>
)

/** Custom branded icon for Activate / Deactivate Staff menu action. */
const StaffStatusBrandIcon: FC<{ active: boolean; className?: string }> = ({
  active,
  className = 'w-[18px] h-[18px] shrink-0',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle
      cx="10"
      cy="8.2"
      r="3.3"
      className={
        active
          ? 'fill-emerald-500/15 stroke-emerald-600 dark:stroke-emerald-400'
          : 'fill-amber-500/15 stroke-amber-600 dark:stroke-amber-400'
      }
      strokeWidth="1.6"
    />
    <path
      d="M4.2 19c.6-2.9 2.9-4.5 5.8-4.5 1.8 0 3.3.6 4.4 1.8"
      className={
        active
          ? 'stroke-emerald-600 dark:stroke-emerald-400'
          : 'stroke-amber-600 dark:stroke-amber-400'
      }
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    {active ? (
      <path
        d="M15.4 12.6l1.7 1.7 3.2-3.4"
        className="stroke-emerald-600 dark:stroke-emerald-400"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ) : (
      <path
        d="M16.2 11.2l3.6 3.6M19.8 11.2l-3.6 3.6"
        className="stroke-amber-600 dark:stroke-amber-400"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    )}
  </svg>
)

/** Custom red-branded icon for Delete Staff menu action. */
const DeleteStaffBrandIcon: FC<{ className?: string }> = ({
  className = 'w-[18px] h-[18px] shrink-0',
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
  </svg>
)

export const StaffManagementTab: FC = () => {
  const { language } = useLanguageStore()

  const queryClient = useQueryClient()
  const [orgId, setOrgId] = useState<string | null>(
    localStorage.getItem('emenu_tenant_id') || localStorage.getItem('emenu_organization_id')
  )
  const [businessId, setBusinessId] = useState<string | null>(
    localStorage.getItem('emenu_business_id')
  )
  const [activeBranchId, setActiveBranchId] = useState<string>(() => {
    return localStorage.getItem('emenu_branch_id') || 'all'
  })
  const [isSwitchingBranch, setIsSwitchingBranch] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false)
  const [errorMessage] = useState<string | null>(null)

  const [isAddStaffModalOpen, setIsAddStaffModalOpen] = useState(false)
  const [addStaffAnchorRect, setAddStaffAnchorRect] = useState<AnchorRect | null>(null)
  const [creationMode, setCreationMode] = useState<'invite_link' | 'direct'>('invite_link')
  const [createdInvite, setCreatedInvite] = useState<InviteResponse | null>(null)
  const [permissionsAnchorRect, setPermissionsAnchorRect] = useState<AnchorRect | null>(null)
  const [openActionMenu, setOpenActionMenu] = useState<{
    staff: StaffMember
    anchorRect: AnchorRect
  } | null>(null)
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState<{
    staff: StaffMember
    anchorRect: AnchorRect
  } | null>(null)
  const [isDeletingStaff, setIsDeletingStaff] = useState(false)
  const [revealedPins, setRevealedPins] = useState<Record<string, boolean>>({})
  const [selectedStaffIdForPhoto, setSelectedStaffIdForPhoto] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [colWidths, setColWidths] = useState<Record<StaffColKey, number>>(() => {
    try {
      const saved = localStorage.getItem(STAFF_COL_WIDTHS_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        return { ...DEFAULT_STAFF_COL_WIDTHS, ...parsed }
      }
    } catch {
      // Ignore corrupt storage
    }
    return DEFAULT_STAFF_COL_WIDTHS
  })
  const [resizingCol, setResizingCol] = useState<StaffColKey | null>(null)
  const [colFilters, setColFilters] = useState<{
    staff: string
    role: string
    email: string
    phone: string
    branch: string
    pin: 'all' | 'set' | 'unset'
  }>({
    staff: '',
    role: 'all',
    email: '',
    phone: '',
    branch: 'all',
    pin: 'all',
  })
  const [activeFilterMenu, setActiveFilterMenu] = useState<{
    col: StaffFilterColKey
    anchorRect: AnchorRect
  } | null>(null)

  const hasActiveColFilters =
    colFilters.staff.trim() !== '' ||
    colFilters.role !== 'all' ||
    colFilters.email.trim() !== '' ||
    colFilters.phone.trim() !== '' ||
    colFilters.branch !== 'all' ||
    colFilters.pin !== 'all'

  const clearAllColFilters = () => {
    setColFilters({
      staff: '',
      role: 'all',
      email: '',
      phone: '',
      branch: 'all',
      pin: 'all',
    })
  }

  const startColumnResize = (col: StaffColKey, e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    const startX = e.clientX
    const startWidth = colWidths[col]
    setResizingCol(col)
    const prevCursor = document.body.style.cursor
    const prevSelect = document.body.style.userSelect
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'

    let latestWidth = startWidth
    const onMove = (moveEvent: MouseEvent) => {
      latestWidth = Math.max(MIN_STAFF_COL_WIDTHS[col], startWidth + (moveEvent.clientX - startX))
      setColWidths((prev) => ({ ...prev, [col]: latestWidth }))
    }
    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      document.body.style.cursor = prevCursor
      document.body.style.userSelect = prevSelect
      setResizingCol(null)
      setColWidths((prev) => {
        const next = { ...prev, [col]: latestWidth }
        try {
          localStorage.setItem(STAFF_COL_WIDTHS_KEY, JSON.stringify(next))
        } catch {
          // Ignore storage quota errors
        }
        return next
      })
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const resetColumnWidth = (col: StaffColKey) => {
    setColWidths((prev) => {
      const next = { ...prev, [col]: DEFAULT_STAFF_COL_WIDTHS[col] }
      try {
        localStorage.setItem(STAFF_COL_WIDTHS_KEY, JSON.stringify(next))
      } catch {
        // Ignore storage quota errors
      }
      return next
    })
  }

  const totalTableWidth =
    colWidths.staff +
    colWidths.email +
    colWidths.phone +
    colWidths.branch +
    colWidths.pin +
    colWidths.actions

  // 1. TanStack Query: Current User & Org
  const { data: currentUser } = useCurrentUser()
  useEffect(() => {
    const userOrg = currentUser?.memberships?.[0]?.organization_id
    if (userOrg && userOrg !== orgId) {
      setOrgId(userOrg)
      localStorage.setItem('emenu_tenant_id', userOrg)
      localStorage.setItem('emenu_organization_id', userOrg)
    }
  }, [currentUser, orgId])

  // 2. TanStack Query: Businesses & Branches
  const { data: businesses } = useBusinesses()
  useEffect(() => {
    if (!businessId && businesses && businesses.length > 0) {
      setBusinessId(businesses[0].id)
      localStorage.setItem('emenu_business_id', businesses[0].id)
    }
  }, [businesses, businessId])

  const { data: rawBranches } = useBranches(businessId)
  const branches: BranchOption[] = useMemo(() => {
    if (!rawBranches || rawBranches.length === 0) return []
    return rawBranches.map((b) => ({
      id: b.id,
      name_en: b.name_en,
      name_km: b.name_km || b.name_en,
    }))
  }, [rawBranches])

  useEffect(() => {
    if (!rawBranches || rawBranches.length === 0) return
    const stored = localStorage.getItem('emenu_branch_id')
    if (stored === 'all') {
      if (activeBranchId !== 'all') setActiveBranchId('all')
    } else if (stored && rawBranches.some((b) => b.id === stored)) {
      if (activeBranchId !== stored) setActiveBranchId(stored)
    } else if (!activeBranchId) {
      setActiveBranchId(rawBranches[0].id)
    }
  }, [rawBranches])

  // 3. TanStack Query: Staff Members
  const { data: rawStaff, isLoading: isStaffLoading } = useStaffMembers(
    orgId,
    activeBranchId && isUuid(activeBranchId) ? activeBranchId : undefined
  )
  const revokeStaffMutation = useRevokeStaffMember(orgId)
  const inviteStaffMutation = useInviteStaffMember(orgId)
  const sendInviteMutation = useSendStaffInvitation(orgId)
  const updateStaffMutation = useUpdateStaffMember(orgId)
  const uploadMedia = useUploadMedia(isUuid(businessId) ? businessId : null)

  const staffList: StaffMember[] = useMemo(() => {
    if (!rawStaff || rawStaff.length === 0) return []
    const sortedRaw = [...(rawStaff as any[])].sort((a, b) => {
      const timeA = a.created_at ? Date.parse(a.created_at) : 0
      const timeB = b.created_at ? Date.parse(b.created_at) : 0
      if (timeA !== timeB) return timeA - timeB
      return String(a.id || '').localeCompare(String(b.id || ''))
    })
    const mapped: StaffMember[] = sortedRaw.map((m: any) => ({
      id: m.id,
      organization_id: m.organization_id,
      user_id: m.user_id,
      branch_id: m.branch_id,
      full_name: m.full_name,
      phone: m.phone || '',
      email: m.email || null,
      avatar_url: m.avatar_url || null,
      role: m.role || 'WAITER',
      job_title: m.job_title || null,
      pos_pin: m.pos_pin || null,
      pin_code: m.pos_pin || '••••',
      pos_permissions: m.pos_permissions || null,
      is_owner: m.is_owner || false,
      is_active: (m.status || '').toUpperCase() === 'ACTIVE',
      status: m.status || 'active',
      created_at: m.created_at ? m.created_at.split('T')[0] : '2026-08-01',
    }))
    return activeBranchId && isUuid(activeBranchId)
      ? mapped.filter((m) => m.branch_id === activeBranchId)
      : mapped
  }, [rawStaff, activeBranchId])

  const filteredStaffList = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    const staffQ = colFilters.staff.toLowerCase().trim()
    const emailQ = colFilters.email.toLowerCase().trim()
    const phoneQ = colFilters.phone.toLowerCase().trim()

    return staffList.filter((staff) => {
      const branchObj = branches.find((b) => b.id === staff.branch_id)
      const roleUpper = (staff.role || '').toUpperCase()

      if (q) {
        const nameMatch = staff.full_name.toLowerCase().includes(q)
        const emailMatch = staff.email ? staff.email.toLowerCase().includes(q) : false
        const phoneMatch = staff.phone ? staff.phone.includes(q) : false
        const roleMatch = staff.role ? staff.role.toLowerCase().includes(q) : false
        const branchMatch = branchObj
          ? (branchObj.name_en && branchObj.name_en.toLowerCase().includes(q)) ||
            (branchObj.name_km && branchObj.name_km.includes(q))
          : false
        if (!(nameMatch || emailMatch || phoneMatch || roleMatch || branchMatch)) return false
      }

      if (staffQ && !staff.full_name.toLowerCase().includes(staffQ)) return false
      if (colFilters.role !== 'all') {
        const normalizedRole =
          colFilters.role === 'KITCHEN' && roleUpper === 'CHEF' ? 'CHEF' : colFilters.role
        const matchesRole =
          (colFilters.role === 'OWNER' && staff.is_owner) ||
          roleUpper === colFilters.role ||
          roleUpper === normalizedRole
        if (!matchesRole) return false
      }
      if (emailQ && !(staff.email || '').toLowerCase().includes(emailQ)) return false
      if (phoneQ && !(staff.phone || '').toLowerCase().includes(phoneQ)) return false
      if (colFilters.branch !== 'all' && staff.branch_id !== colFilters.branch) return false
      if (colFilters.pin === 'set' && !staff.pos_pin) return false
      if (colFilters.pin === 'unset' && !!staff.pos_pin) return false

      return true
    })
  }, [staffList, searchQuery, colFilters, branches])

  const isLoading = isSwitchingBranch || (isStaffLoading && staffList.length === 0)

  useEffect(() => {
    if (!isStaffLoading) {
      setIsSwitchingBranch(false)
    }
  }, [isStaffLoading])

  useEffect(() => {
    const handleBranchChanged = (e: any) => {
      const newBranchId = e.detail?.branchId
      if (newBranchId) {
        setIsSwitchingBranch(true)
        setActiveBranchId(newBranchId)
        queryClient.invalidateQueries({ queryKey: ['staff'] })
      }
    }
    window.addEventListener('emenu:branch-changed', handleBranchChanged)
    return () => window.removeEventListener('emenu:branch-changed', handleBranchChanged)
  }, [queryClient])

  // Form State for Adding Staff
  const [newStaff, setNewStaff] = useState({
    full_name: '',
    phone: '',
    email: '',
    avatar_url: null as string | null,
    role: 'WAITER' as StaffMember['role'],
    branch_id: '',
    pin_code: '',
    password: '',
  })
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  // POS Order Permissions Modal State
  const [permissionsStaff, setPermissionsStaff] = useState<StaffMember | null>(null)
  const [permissionsForm, setPermissionsForm] = useState<StaffPosPermissions>({
    can_void_item: false,
    can_cancel_order: false,
    can_override_price: false,
  })
  const [isSavingPermissions, setIsSavingPermissions] = useState(false)

  // Edit Staff Modal State
  const [editStaffTarget, setEditStaffTarget] = useState<StaffMember | null>(null)
  const [editAnchorRect, setEditAnchorRect] = useState<AnchorRect | null>(null)
  const [editForm, setEditForm] = useState({
    full_name: '',
    phone: '',
    role: 'WAITER' as StaffMember['role'],
    branch_id: '',
    pin_code: '',
  })
  const [editError, setEditError] = useState<string | null>(null)
  const [isSavingEdit, setIsSavingEdit] = useState(false)

  // Quick Set / Reset POS PIN Modal State
  const [pinStaffTarget, setPinStaffTarget] = useState<StaffMember | null>(null)
  const [pinAnchorRect, setPinAnchorRect] = useState<AnchorRect | null>(null)
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState<string | null>(null)
  const [isSavingPin, setIsSavingPin] = useState(false)

  // Row quick action loading state
  const [busyActionStaffId, setBusyActionStaffId] = useState<string | null>(null)

  const handleSaveEditStaff = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editStaffTarget) return
    if (!editForm.full_name.trim()) {
      setEditError(language === 'km' ? 'សូមបញ្ចូលឈ្មោះបុគ្គលិក' : 'Staff full name is required')
      return
    }
    if (editForm.pin_code.trim() && editForm.pin_code.trim().length !== 4) {
      setEditError(language === 'km' ? 'លេខកូដ PIN ត្រូវតែមាន ៤ ខ្ទង់' : 'PIN code must be exactly 4 digits')
      return
    }
    setEditError(null)
    setIsSavingEdit(true)
    try {
      await updateStaffMutation.mutateAsync({
        memberId: editStaffTarget.id,
        payload: {
          full_name: editForm.full_name.trim(),
          phone: editForm.phone.trim() || null,
          ...(editStaffTarget.is_owner ? {} : { role: toStaffRole(editForm.role) }),
          branch_id: editForm.branch_id || null,
          pos_pin: editForm.pin_code.trim() || null,
        },
      })
      queryClient.invalidateQueries({ queryKey: ['staff'] })
      queryClient.invalidateQueries({ queryKey: ['staff-detail', orgId, editStaffTarget.id] })
      setEditStaffTarget(null)
      setEditAnchorRect(null)
    } catch (err: any) {
      setEditError(getApiErrorMessage(err, language === 'km' ? 'បរាជ័យក្នុងការកែសម្រួលបុគ្គលិក' : 'Failed to update staff member'))
    } finally {
      setIsSavingEdit(false)
    }
  }

  const handleSaveQuickPin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pinStaffTarget) return
    const trimmed = pinInput.trim()
    if (trimmed && trimmed.length !== 4) {
      setPinError(language === 'km' ? 'លេខកូដ PIN ត្រូវតែមាន ៤ ខ្ទង់' : 'PIN code must be exactly 4 digits')
      return
    }
    setPinError(null)
    setIsSavingPin(true)
    try {
      await updateStaffMutation.mutateAsync({
        memberId: pinStaffTarget.id,
        payload: {
          pos_pin: trimmed || null,
        },
      })
      queryClient.invalidateQueries({ queryKey: ['staff'] })
      queryClient.invalidateQueries({ queryKey: ['staff-detail', orgId, pinStaffTarget.id] })
      setPinStaffTarget(null)
      setPinAnchorRect(null)
    } catch (err: any) {
      setPinError(getApiErrorMessage(err, language === 'km' ? 'បរាជ័យក្នុងការកំណត់លេខកូដ PIN' : 'Failed to update POS PIN'))
    } finally {
      setIsSavingPin(false)
    }
  }

  const handleResendInvite = async (staff: StaffMember) => {
    if (!staff.email) return
    setBusyActionStaffId(staff.id)
    setOpenActionMenu(null)
    try {
      const inviteRes = await sendInviteMutation.mutateAsync({
        email: staff.email,
        full_name: staff.full_name,
        role: toStaffRole(staff.role),
        branch_id: staff.branch_id || null,
      })
      setCreatedInvite(inviteRes)
    } catch (err: any) {
      alert(getApiErrorMessage(err, language === 'km' ? 'បរាជ័យក្នុងការផ្ញើការអញ្ជើញឡើងវិញ' : 'Failed to resend invitation'))
    } finally {
      setBusyActionStaffId(null)
    }
  }

  const handleToggleStaffStatus = async (staff: StaffMember) => {
    const isSuspended = (staff.status || '').toUpperCase() === 'SUSPENDED'
    setBusyActionStaffId(staff.id)
    setOpenActionMenu(null)
    try {
      await updateStaffMutation.mutateAsync({
        memberId: staff.id,
        payload: {
          status: isSuspended ? 'active' : 'suspended',
        },
      })
      queryClient.invalidateQueries({ queryKey: ['staff'] })
      queryClient.invalidateQueries({ queryKey: ['staff-detail', orgId, staff.id] })
    } catch (err: any) {
      alert(getApiErrorMessage(err, language === 'km' ? 'បរាជ័យក្នុងការផ្លាស់ប្តូរស្ថានភាព' : 'Failed to update staff status'))
    } finally {
      setBusyActionStaffId(null)
    }
  }

  const handleSavePermissions = async () => {
    if (!permissionsStaff) return
    setIsSavingPermissions(true)
    try {
      await updateStaffMutation.mutateAsync({
        memberId: permissionsStaff.id,
        payload: {
          pos_permissions: permissionsForm as any,
        },
      })
      queryClient.invalidateQueries({ queryKey: ['staff'] })
      setPermissionsStaff(null)
    } catch (err: any) {
      console.error('Failed to update permissions:', err)
      alert(language === 'km' ? 'បរាជ័យក្នុងការរក្សាទុកសិទ្ធិ' : 'Failed to save permissions')
    } finally {
      setIsSavingPermissions(false)
    }
  }

  const togglePinVisibility = (staffId: string) => {
    setRevealedPins((prev) => ({ ...prev, [staffId]: !prev[staffId] }))
  }

  const validateForm = () => {
    const errs: Record<string, string> = {}
    if (!newStaff.full_name.trim()) {
      errs.full_name = language === 'km' ? 'សូមបញ្ចូលឈ្មោះបុគ្គលិក' : 'Staff full name is required'
    }
    if (!newStaff.phone.trim() && !newStaff.email.trim()) {
      errs.phone = language === 'km' ? 'សូមបញ្ចូលលេខទូរស័ព្ទ ឬ អ៊ីមែល' : 'Phone number or email is required'
    }
    if (newStaff.pin_code && newStaff.pin_code.length !== 4) {
      errs.pin_code = language === 'km' ? 'លេខកូដ PIN ត្រូវតែមាន ៤ ខ្ទង់' : 'PIN code must be exactly 4 digits'
    }
    if (creationMode === 'direct' && newStaff.password.length < 8) {
      errs.password =
        language === 'km'
          ? 'ពាក្យសម្ងាត់ត្រូវមានយ៉ាងហោចណាស់ ៨ តួអក្សរ'
          : 'Password must be at least 8 characters'
    }
    setFormErrors(errs)
    return Object.keys(errs).length === 0
  }

  // 3. Create Staff Member in Tenant DB
  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      if (!isUuid(orgId)) {
        alert('Organization context missing')
        setIsSubmitting(false)
        return
      }

      const assignedBranch =
        (isUuid(activeBranchId) ? activeBranchId : null) ||
        (isUuid(localStorage.getItem('emenu_branch_id')) ? localStorage.getItem('emenu_branch_id') : null) ||
        (branches.length > 0 ? branches[0].id : null)

      if (creationMode === 'invite_link') {
        const inviteResult = await sendInviteMutation.mutateAsync({
          full_name: newStaff.full_name.trim(),
          phone: newStaff.phone.trim() || null,
          email: newStaff.email.trim() || null,
          role: toStaffRole(newStaff.role),
          branch_id: assignedBranch,
          pos_pin: newStaff.pin_code.trim() || null,
          avatar_url: newStaff.avatar_url || null,
        })
        setCreatedInvite(inviteResult)
      } else {
        await inviteStaffMutation.mutateAsync({
          full_name: newStaff.full_name.trim(),
          phone: newStaff.phone.trim() || null,
          email: newStaff.email.trim() || null,
          role: toStaffRole(newStaff.role),
          branch_id: assignedBranch,
          pos_pin: newStaff.pin_code.trim() || null,
          avatar_url: newStaff.avatar_url || null,
          password: newStaff.password,
        })
      }

      queryClient.invalidateQueries({ queryKey: ['staff', orgId] })

      setNewStaff({
        full_name: '',
        phone: '',
        email: '',
        avatar_url: null,
        role: 'WAITER',
        branch_id: '',
        pin_code: '',
        password: '',
      })
      setFormErrors({})
      setIsAddStaffModalOpen(false)
    } catch (err) {
      const msg = getApiErrorMessage(
        err,
        language === 'km' ? 'មិនអាចបង្កើតបុគ្គលិកបានទេ' : 'Failed to create staff member'
      )
      setFormErrors((prev) => ({ ...prev, general: msg }))
    } finally {
      setIsSubmitting(false)
    }
  }

  // 4. Delete / Revoke Staff Member
  const handleConfirmDeleteStaff = async () => {
    const memberId = deleteConfirmTarget?.staff.id
    if (!memberId || !isUuid(memberId)) return

    setIsDeletingStaff(true)
    try {
      if (isUuid(orgId)) {
        await revokeStaffMutation.mutateAsync(memberId)
      }
      setDeleteConfirmTarget(null)
    } catch {
      alert(language === 'km' ? 'មិនអាចលុបបុគ្គលិកបានទេ' : 'Failed to delete staff member')
    } finally {
      setIsDeletingStaff(false)
    }
  }

  // 5. Upload Profile Photo to Backend Media Storage
  const handleUploadPhoto = async (file: File): Promise<string | null> => {
    setIsUploadingPhoto(true)
    try {
      const { url } = await uploadMedia.mutateAsync(file)
      return url
    } catch {
      alert('Failed to upload image')
      return null
    } finally {
      setIsUploadingPhoto(false)
    }
  }

  const handleNewStaffAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const uploadedUrl = await handleUploadPhoto(file)
      if (uploadedUrl) {
        setNewStaff((prev) => ({ ...prev, avatar_url: uploadedUrl }))
      }
    }
  }

  const handleRowAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && selectedStaffIdForPhoto) {
      const uploadedUrl = await handleUploadPhoto(file)
      if (uploadedUrl && isUuid(orgId)) {
        await updateStaffMutation
          .mutateAsync({ memberId: selectedStaffIdForPhoto, payload: { avatar_url: uploadedUrl } })
          .catch(() => null)
      }
      setSelectedStaffIdForPhoto(null)
    }
  }

  return (
    <div className="space-y-2.5 w-full h-full min-h-0 flex flex-col">
      {/* Hidden File input for changing photo directly on row */}
      <input
        id="change-staff-avatar-input"
        type="file"
        accept="image/*"
        onChange={handleRowAvatarChange}
        className="hidden"
      />

      {/* Primary Actions & Search Bar */}
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-start gap-2.5">
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={(e) => {
            setAddStaffAnchorRect(toAnchorRect(e.currentTarget))
            const currentBranch =
              (isUuid(activeBranchId) ? activeBranchId : null) ||
              (isUuid(localStorage.getItem('emenu_branch_id')) ? localStorage.getItem('emenu_branch_id') : null) ||
              (branches.length > 0 ? branches[0].id : '')
            setFormErrors({})
            setNewStaff({
              full_name: '',
              phone: '',
              email: '',
              avatar_url: null,
              role: 'WAITER',
              branch_id: currentBranch,
              pin_code: '',
              password: '',
            })
            setIsAddStaffModalOpen(true)
          }}
          className="text-xs sm:text-sm font-semibold px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow-lg shadow-emerald-950/25 hover:shadow-xl hover:shadow-emerald-950/30 transition-all w-fit shrink-0"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          {language === 'km' ? 'បន្ថែមបុគ្គលិកថ្មី' : 'Add Staff Member'}
        </Button>

        {/* Search Field */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              language === 'km'
                ? 'ស្វែងរកតាមឈ្មោះ អ៊ីមែល ឬលេខទូរស័ព្ទ…'
                : 'Search by name, email or phone…'
            }
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 dark:focus:border-zinc-100 transition-all shadow-md shadow-zinc-900/10 focus:shadow-lg"
          />
        </div>

        {hasActiveColFilters && (
          <button
            type="button"
            onClick={clearAllColFilters}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors cursor-pointer w-fit shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span>{language === 'km' ? 'លុបតម្រង' : 'Clear Filters'}</span>
          </button>
        )}
      </div>

      {errorMessage && (
        <p className="text-xs font-medium text-red-500">
          {errorMessage}
        </p>
      )}

      {/* Single Column Row List */}
      {isLoading ? (
        <div className="h-64 flex flex-col items-center justify-center">
          <EmenuLoader
            size="md"
            message={language === 'km' ? 'កំពុងទាញយកទិន្នន័យបុគ្គលិក...' : 'Loading staff members...'}
          />
        </div>
      ) : staffList.length === 0 ? (
        <div className="min-h-[50vh] flex flex-col items-center justify-center text-center py-16">
          <p className="text-sm sm:text-base font-medium text-zinc-500">
            {language === 'km' ? 'មិនមានបុគ្គលិកនៅក្នុងសាខានេះនៅឡើយទេ' : 'No staff members in this branch yet'}
          </p>
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col w-full rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden shadow-lg shadow-zinc-900/8 dark:shadow-black/30">
          <div className="flex-1 min-h-0 w-full overflow-auto">
            <table
              className="table-fixed text-left border-collapse"
              style={{ width: totalTableWidth, minWidth: '100%' }}
            >
              <colgroup>
                <col style={{ width: colWidths.staff }} />
                <col style={{ width: colWidths.email }} />
                <col style={{ width: colWidths.phone }} />
                <col style={{ width: colWidths.branch }} />
                <col style={{ width: colWidths.pin }} />
                <col style={{ width: colWidths.actions }} />
              </colgroup>
              <thead className="sticky top-0 z-10 bg-zinc-50/95 dark:bg-zinc-900/95 backdrop-blur-xs border-b border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 uppercase text-sm tracking-wide">
                <tr>
                  {(
                    [
                      { key: 'staff', label: language === 'km' ? 'បុគ្គលិក' : 'Staff Member', filterable: true, active: colFilters.staff.trim() !== '' || colFilters.role !== 'all', pad: 'pl-5 pr-3' },
                      { key: 'email', label: language === 'km' ? 'អ៊ីមែល' : 'Email', filterable: true, active: colFilters.email.trim() !== '', pad: 'px-3' },
                      { key: 'phone', label: language === 'km' ? 'លេខទូរស័ព្ទ' : 'Phone', filterable: true, active: colFilters.phone.trim() !== '', pad: 'px-3' },
                      { key: 'branch', label: language === 'km' ? 'សាខា' : 'Branch', filterable: true, active: colFilters.branch !== 'all', pad: 'px-3' },
                      { key: 'pin', label: language === 'km' ? 'លេខកូដ PIN' : 'POS PIN', filterable: true, active: colFilters.pin !== 'all', pad: 'px-3' },
                      { key: 'actions', label: language === 'km' ? 'សកម្មភាព' : 'Actions', filterable: false, active: false, pad: 'pl-2 pr-5 text-right' },
                    ] as const
                  ).map((col) => (
                    <th
                      key={col.key}
                      className={`relative py-3 ${col.pad} font-semibold whitespace-nowrap select-none overflow-hidden group`}
                    >
                      <div
                        className={`flex items-center gap-1.5 min-w-0 ${
                          col.key === 'actions' ? 'justify-end' : 'justify-between'
                        }`}
                      >
                        <span className="truncate">{col.label}</span>
                        {col.filterable && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              const rect = toAnchorRect(e.currentTarget)
                              if (!rect) return
                              setActiveFilterMenu((prev) =>
                                prev?.col === col.key ? null : { col: col.key as StaffFilterColKey, anchorRect: rect }
                              )
                            }}
                            title={language === 'km' ? `តម្រង ${col.label}` : `Filter ${col.label}`}
                            aria-label={`Filter ${col.label}`}
                            className={`p-1 rounded-md transition-colors cursor-pointer shrink-0 ${
                              col.active
                                ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50'
                                : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/70 dark:hover:bg-zinc-800'
                            }`}
                          >
                            <ColumnFilterBrandIcon active={col.active} />
                          </button>
                        )}
                      </div>
                      {/* Excel-style column resize handle (double-click to reset) */}
                      <div
                        role="separator"
                        aria-orientation="vertical"
                        onMouseDown={(e) => startColumnResize(col.key, e)}
                        onDoubleClick={() => resetColumnWidth(col.key)}
                        title={
                          language === 'km'
                            ? 'ទាញដើម្បីប្ដូរទទឹង (ចុចពីរដងដើម្បីកំណត់ឡើងវិញ)'
                            : 'Drag to resize column (double-click to reset)'
                        }
                        className={`absolute top-0 right-0 h-full w-2 cursor-col-resize z-20 flex items-center justify-center`}
                      >
                        <span
                          className={`block w-[2px] h-5 rounded-full transition-colors ${
                            resizingCol === col.key
                              ? 'bg-emerald-500 h-full'
                              : 'bg-zinc-300/70 dark:bg-zinc-700/70 group-hover:bg-emerald-500/80'
                          }`}
                        />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                {filteredStaffList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 px-4 text-center text-sm font-medium text-zinc-500">
                      <div className="flex flex-col items-center gap-2">
                        <span>
                          {language === 'km'
                            ? 'មិនមានបុគ្គលិកត្រូវនឹងការស្វែងរក ឬតម្រងទេ'
                            : 'No staff members match the search or filters'}
                        </span>
                        {hasActiveColFilters && (
                          <button
                            type="button"
                            onClick={clearAllColFilters}
                            className="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
                          >
                            {language === 'km' ? 'លុបតម្រងទាំងអស់' : 'Clear all filters'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : filteredStaffList.map((staff) => {
                  const isPinVisible = !!revealedPins[staff.id]
                  const branchObj = branches.find((b) => b.id === staff.branch_id)
                  const roleUpper = staff.role?.toUpperCase()
                  const roleLabel =
                    staff.is_owner || roleUpper === 'OWNER'
                      ? language === 'km'
                        ? 'ម្ចាស់ហាង (Owner)'
                        : 'Owner'
                      : roleUpper === 'MANAGER'
                        ? language === 'km'
                          ? 'អ្នកគ្រប់គ្រង (Manager)'
                          : 'Manager'
                        : roleUpper === 'CASHIER'
                          ? language === 'km'
                            ? 'បេឡា (Cashier)'
                            : 'Cashier'
                          : roleUpper === 'WAITER'
                            ? language === 'km'
                              ? 'អ្នករត់តុ (Waiter)'
                              : 'Waiter'
                            : roleUpper === 'KITCHEN' || roleUpper === 'CHEF'
                              ? language === 'km'
                                ? 'ចុងភៅ (Kitchen)'
                                : 'Kitchen'
                              : roleUpper === 'INVENTORY'
                                ? language === 'km'
                                  ? 'គ្រប់គ្រងស្តុក (Inventory)'
                                  : 'Inventory'
                                : roleUpper === 'MENU_EDITOR'
                                  ? language === 'km'
                                    ? 'រៀបចំម៉ឺនុយ (Menu Editor)'
                                    : 'Menu Editor'
                                  : roleUpper === 'REPORT_VIEWER'
                                    ? language === 'km'
                                      ? 'មើលរបាយការណ៍ (Report Viewer)'
                                      : 'Report Viewer'
                                    : staff.role

                  return (
                    <tr
                      key={staff.id}
                      className="hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40 transition-colors"
                    >
                      {/* 1. Identity & Role */}
                      <td className="py-3 pl-5 pr-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative group shrink-0">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 overflow-hidden flex items-center justify-center text-zinc-700 dark:text-zinc-200 font-semibold text-sm">
                              {staff.avatar_url ? (
                                <img
                                  src={staff.avatar_url}
                                  alt={staff.full_name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                staff.full_name.charAt(0).toUpperCase()
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedStaffIdForPhoto(staff.id)
                                document.getElementById('change-staff-avatar-input')?.click()
                              }}
                              className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white cursor-pointer"
                              title={language === 'km' ? 'ប្តូររូបថត' : 'Change photo'}
                            >
                              <Camera className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-semibold text-sm sm:text-base text-zinc-950 dark:text-zinc-50 truncate leading-tight">
                                {staff.full_name}
                              </span>
                              {(staff.status || '').toUpperCase() === 'SUSPENDED' && (
                                <span className="shrink-0 inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                                  {language === 'km' ? 'ផ្អាក' : 'Inactive'}
                                </span>
                              )}
                              {(staff.status || '').toUpperCase() === 'INVITED' && (
                                <span className="shrink-0 inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300">
                                  {language === 'km' ? 'បានអញ្ជើញ' : 'Invited'}
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                              {roleLabel}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* 2. Email */}
                      <td className="py-3 px-3 text-sm text-zinc-700 dark:text-zinc-300 truncate overflow-hidden">
                        {staff.email || '—'}
                      </td>

                      {/* 3. Phone */}
                      <td className="py-3 px-3 text-sm text-zinc-700 dark:text-zinc-300 font-sans tabular-nums truncate overflow-hidden whitespace-nowrap">
                        {staff.phone || '—'}
                      </td>

                      {/* 4. Branch */}
                      <td className="py-3 px-3 text-sm text-zinc-700 dark:text-zinc-300 truncate overflow-hidden whitespace-nowrap">
                        {branchObj ? (language === 'km' ? branchObj.name_km || branchObj.name_en : branchObj.name_en) : '—'}
                      </td>

                      {/* 5. POS PIN */}
                      <td className="py-3 px-3 whitespace-nowrap overflow-hidden">
                        <div className="inline-flex items-center gap-1.5">
                          {staff.pos_pin ? (
                            <span className="inline-block w-12 text-sm font-sans tabular-nums tracking-widest text-zinc-800 dark:text-zinc-200">
                              {isPinVisible ? staff.pos_pin.slice(0, 4) : '••••'}
                            </span>
                          ) : (
                            <span className="inline-block w-12 text-xs font-medium text-zinc-400 dark:text-zinc-500">
                              None
                            </span>
                          )}
                          <button
                            type="button"
                            disabled={!staff.pos_pin}
                            onClick={() => togglePinVisibility(staff.id)}
                            className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:text-zinc-400 transition-colors cursor-pointer shrink-0"
                            title={
                              !staff.pos_pin
                                ? language === 'km'
                                  ? 'មិនទាន់កំណត់លេខកូដ PIN'
                                  : 'PIN not set'
                                : isPinVisible
                                  ? 'Hide PIN'
                                  : 'Show PIN'
                            }
                          >
                            {isPinVisible && staff.pos_pin ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* 6. Actions */}
                      <td className="py-3 pl-2 pr-5 text-right whitespace-nowrap overflow-hidden">
                        <button
                          type="button"
                          onClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect()
                            const anchorRect: AnchorRect = {
                              top: rect.top,
                              bottom: rect.bottom,
                              left: rect.left,
                              right: rect.right,
                            }
                            setOpenActionMenu((prev) =>
                              prev?.staff.id === staff.id ? null : { staff, anchorRect }
                            )
                          }}
                          className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors cursor-pointer"
                          title={language === 'km' ? 'សកម្មភាព' : 'Actions'}
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Add Staff Member */}
      {isAddStaffModalOpen && (() => {
        const anchoredStyle = getAnchoredModalStyle(addStaffAnchorRect, 448, {
          allowScroll: true,
          estimatedHeight: 560,
        })
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div
              className={`fixed inset-0 ${anchoredStyle ? 'bg-black/15' : 'bg-black/50 backdrop-blur-sm modal-backdrop-animate'}`}
              onClick={() => setIsAddStaffModalOpen(false)}
            />
            <div style={anchoredStyle} className={`relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full p-6 sm:p-7 space-y-4 shadow-2xl modal-dialog-animate z-10 ${anchoredStyle ? '' : 'max-w-md my-auto'}`}>
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
                <h2 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50">
                  {language === 'km' ? 'បន្ថែមបុគ្គលិកថ្មី' : 'Add Staff Member'}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsAddStaffModalOpen(false)}
                  aria-label="Close"
                  className="p-2 rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mode Selector */}
              <div className="flex p-1 rounded-xl bg-zinc-100 dark:bg-zinc-800">
                <button
                  type="button"
                  onClick={() => setCreationMode('invite_link')}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all ${creationMode === 'invite_link'
                    ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                    }`}
                >
                  {language === 'km' ? 'តំណអញ្ជើញ (Link)' : 'Invitation Link'}
                </button>
                <button
                  type="button"
                  onClick={() => setCreationMode('direct')}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all ${creationMode === 'direct'
                    ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                    }`}
                >
                  {language === 'km' ? 'បង្កើតផ្ទាល់ (Password)' : 'Direct Password'}
                </button>
              </div>

              <form onSubmit={handleCreateStaff} className="space-y-3" autoComplete="off">
                {formErrors.general && (
                  <div className="p-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 text-xs leading-relaxed">
                    {formErrors.general}
                  </div>
                )}

                {/* Avatar Upload Trigger */}
                <div className="flex flex-col items-center justify-center text-center py-2">
                  <label
                    htmlFor="staff-avatar-upload"
                    className="relative group cursor-pointer block mb-2"
                  >
                    <div className="w-16 h-16 rounded-full border-2 border-dashed border-zinc-300 dark:border-zinc-700 hover:border-emerald-500 dark:hover:border-emerald-500 bg-zinc-50 dark:bg-zinc-800/60 overflow-hidden flex items-center justify-center text-zinc-400 transition-colors shrink-0 mx-auto">
                      {isUploadingPhoto ? (
                        <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
                      ) : newStaff.avatar_url ? (
                        <img
                          src={newStaff.avatar_url}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Camera className="w-6 h-6 group-hover:text-emerald-600 transition-colors" />
                      )}
                    </div>
                  </label>
                  <div>
                    <label
                      htmlFor="staff-avatar-upload"
                      className="cursor-pointer text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline block"
                    >
                      {language === 'km' ? 'ផ្ទុកឡើងរូបថតបុគ្គលិក' : 'Upload Staff Photo'}
                    </label>
                    <span className="text-[11px] text-zinc-400 block mt-0.5">
                      JPG, PNG or WEBP (Max 2MB)
                    </span>
                    <input
                      id="staff-avatar-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleNewStaffAvatar}
                      className="hidden"
                    />
                  </div>
                </div>

                {/* Full Name */}
                <div>
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                    {language === 'km' ? 'ឈ្មោះពេញ' : 'Full Name'} *
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="off"
                    placeholder={language === 'km' ? 'បញ្ចូលឈ្មោះពេញរបស់បុគ្គលិក' : 'Enter staff full name'}
                    value={newStaff.full_name}
                    onChange={(e) => {
                      setNewStaff({ ...newStaff, full_name: e.target.value })
                      if (formErrors.full_name) {
                        setFormErrors((prev) => ({ ...prev, full_name: '' }))
                      }
                    }}
                    className={`w-full px-4 py-2.5 rounded-full border ${formErrors.full_name ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-700'
                      } bg-transparent text-sm focus:outline-none focus:border-emerald-600 transition-all`}
                  />
                  {formErrors.full_name && (
                    <p className="text-xs text-red-500 mt-1">{formErrors.full_name}</p>
                  )}
                </div>

                {/* Phone & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                      {language === 'km' ? 'លេខទូរស័ព្ទ' : 'Phone Number'}
                    </label>
                    <input
                      type="text"
                      autoComplete="off"
                      placeholder={language === 'km' ? 'បញ្ចូលលេខទូរស័ព្ទទំនាក់ទំនង' : 'Enter contact phone number'}
                      value={newStaff.phone}
                      onChange={(e) => {
                        setNewStaff({ ...newStaff, phone: e.target.value })
                        if (formErrors.phone) {
                          setFormErrors((prev) => ({ ...prev, phone: '' }))
                        }
                      }}
                      className={`w-full px-4 py-2.5 rounded-full border ${formErrors.phone ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-700'
                        } bg-transparent text-sm focus:outline-none focus:border-emerald-600 transition-all`}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                      {language === 'km' ? 'អ៊ីមែល' : 'Email'}
                    </label>
                    <input
                      type="email"
                      autoComplete="off"
                      placeholder={language === 'km' ? 'បញ្ចូលអាសយដ្ឋានអ៊ីមែល' : 'Enter email address'}
                      value={newStaff.email}
                      onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-transparent text-sm focus:outline-none focus:border-emerald-600 transition-all"
                    />
                  </div>
                </div>
                {formErrors.phone && <p className="text-xs text-red-500">{formErrors.phone}</p>}

                {/* Role Selection & 4-Digit POS PIN */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                      {language === 'km' ? 'តួនាទី' : 'Role'}
                    </label>
                    <Select
                      value={newStaff.role}
                      onChange={(val) =>
                        setNewStaff({ ...newStaff, role: val as StaffMember['role'] })
                      }
                      size="md"
                      className="w-full"
                      triggerClassName="px-4 py-2.5 rounded-full"
                      ariaLabel={language === 'km' ? 'តួនាទី' : 'Role'}
                      options={[
                        { value: 'WAITER', label: language === 'km' ? 'អ្នករត់តុ (Waiter)' : 'Waiter' },
                        { value: 'CASHIER', label: language === 'km' ? 'បេឡា (Cashier)' : 'Cashier' },
                        { value: 'KITCHEN', label: language === 'km' ? 'ចុងភៅ (Kitchen)' : 'Kitchen' },
                        { value: 'MANAGER', label: language === 'km' ? 'អ្នកគ្រប់គ្រង (Manager)' : 'Manager' },
                        { value: 'INVENTORY', label: language === 'km' ? 'ស្តុក (Inventory)' : 'Inventory' },
                      ]}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                      {language === 'km' ? 'កូដ POS PIN (៤ ខ្ទង់)' : 'POS PIN (4 digits)'}
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      autoComplete="new-password"
                      placeholder={language === 'km' ? 'លេខ PIN ៤ ខ្ទង់' : '4-digit PIN'}
                      value={newStaff.pin_code}
                      onChange={(e) => {
                        setNewStaff({ ...newStaff, pin_code: e.target.value.replace(/\D/g, '').slice(0, 4) })
                        if (formErrors.pin_code) {
                          setFormErrors((prev) => ({ ...prev, pin_code: '' }))
                        }
                      }}
                      className={`w-full px-4 py-2.5 rounded-full border ${formErrors.pin_code ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-700'
                        } bg-transparent text-sm font-mono tracking-widest focus:outline-none focus:border-emerald-600 transition-all`}
                    />
                    {formErrors.pin_code && (
                      <p className="text-xs text-red-500 mt-1">{formErrors.pin_code}</p>
                    )}
                  </div>
                </div>

                {/* Password for web admin login (only if direct creation mode) */}
                {creationMode === 'direct' ? (
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                      {language === 'km' ? 'ពាក្យសម្ងាត់ចូលប្រើប្រព័ន្ធ' : 'Web Login Password'}
                    </label>
                    <input
                      type="password"
                      autoComplete="new-password"
                      placeholder={language === 'km' ? 'យ៉ាងតិច ៨ តួអក្សរ' : 'At least 8 characters'}
                      value={newStaff.password}
                      required
                      minLength={8}
                      onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-transparent text-sm focus:outline-none focus:border-emerald-600 transition-all"
                    />
                    {formErrors.password && (
                      <p className="text-xs text-red-500 mt-1">{formErrors.password}</p>
                    )}
                  </div>
                ) : (
                  <div className="p-3 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 text-[11px] text-emerald-800 dark:text-emerald-300">
                    {language === 'km'
                      ? 'តំណអញ្ជើញនឹងត្រូវបង្កើតឡើង។ បុគ្គលិកអាចចុចលើតំណដើម្បីកំណត់ពាក្យសម្ងាត់ដោយខ្លួនឯង។'
                      : 'A secure invitation link will be created. The staff member will use it to set their password.'}
                  </div>
                )}

                <div className="pt-3 flex items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsAddStaffModalOpen(false)}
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
                    ) : language === 'km' ? (
                      'រក្សាទុក'
                    ) : (
                      'Save Staff'
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )
      })()}

      {/* Modal: Staff POS Order Permissions */}
      {permissionsStaff && (() => {
        const anchoredStyle = getAnchoredModalStyle(permissionsAnchorRect, 440)
        const closePermissions = () => {
          if (isSavingPermissions) return
          setPermissionsStaff(null)
          setPermissionsAnchorRect(null)
        }
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div
              className={`fixed inset-0 transition-opacity ${anchoredStyle ? 'bg-black/20' : 'bg-black/50 backdrop-blur-xs'
                }`}
              onClick={closePermissions}
            />
            <div
              style={anchoredStyle}
              className={`relative w-full max-w-md bg-white dark:bg-zinc-950 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 space-y-5 z-10 ${anchoredStyle ? 'shadow-2xl shadow-zinc-900/15 dark:shadow-black/50' : 'my-auto shadow-none'
                }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-900">
                <div className="flex items-center gap-2.5">
                  <PosPermissionsBrandIcon />
                  <div>
                    <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">
                      {language === 'km' ? 'សិទ្ធិគ្រប់គ្រងការកម្ម៉ង់ (POS)' : 'Order & POS Permissions'}
                    </h3>
                    <p className="text-xs text-zinc-500">
                      {permissionsStaff.full_name} ({permissionsStaff.role})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closePermissions}
                  disabled={isSavingPermissions}
                  className="p-1 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                {/* Toggle 1: can_void_item */}
                <div className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/30">
                  <div className="space-y-0.5">
                    <div className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {language === 'km' ? 'លុបមុខម្ហូប (Void Items)' : 'Can Void Items'}
                    </div>
                    <div className="text-[11px] text-zinc-500">
                      {language === 'km'
                        ? 'អនុញ្ញាតឱ្យលុបមុខម្ហូបចេញពីការកម្ម៉ង់ដែលបានផ្ញើរួច'
                        : 'Allow removing ordered items from active tickets'}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={permissionsForm.can_void_item}
                    onClick={() =>
                      setPermissionsForm((prev) => ({ ...prev, can_void_item: !prev.can_void_item }))
                    }
                    className={`w-11 h-6 shrink-0 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ease-in-out ${permissionsForm.can_void_item ? 'bg-emerald-600' : 'bg-zinc-300 dark:bg-zinc-700'
                      }`}
                  >
                    <div
                      className={`bg-white w-4 h-4 rounded-full shadow-xs transition-transform duration-200 ease-in-out ${permissionsForm.can_void_item ? 'translate-x-5' : 'translate-x-0'
                        }`}
                    />
                  </button>
                </div>

                {/* Toggle 2: can_cancel_order */}
                <div className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/30">
                  <div className="space-y-0.5">
                    <div className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {language === 'km' ? 'បោះបង់ការកម្ម៉ង់ (Cancel Orders)' : 'Can Cancel Orders'}
                    </div>
                    <div className="text-[11px] text-zinc-500">
                      {language === 'km'
                        ? 'អនុញ្ញាតឱ្យលុបចោលការកម្ម៉ង់ទាំងមូល'
                        : 'Allow cancelling entire open or unpaid orders'}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={permissionsForm.can_cancel_order}
                    onClick={() =>
                      setPermissionsForm((prev) => ({ ...prev, can_cancel_order: !prev.can_cancel_order }))
                    }
                    className={`w-11 h-6 shrink-0 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ease-in-out ${permissionsForm.can_cancel_order ? 'bg-emerald-600' : 'bg-zinc-300 dark:bg-zinc-700'
                      }`}
                  >
                    <div
                      className={`bg-white w-4 h-4 rounded-full shadow-xs transition-transform duration-200 ease-in-out ${permissionsForm.can_cancel_order ? 'translate-x-5' : 'translate-x-0'
                        }`}
                    />
                  </button>
                </div>

                {/* Toggle 3: can_override_price */}
                <div className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/30">
                  <div className="space-y-0.5">
                    <div className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {language === 'km' ? 'កែប្រែតម្លៃមុខម្ហូប (Override Prices)' : 'Can Override Prices'}
                    </div>
                    <div className="text-[11px] text-zinc-500">
                      {language === 'km'
                        ? 'អនុញ្ញាតឱ្យកែសម្រួលតម្លៃមុខម្ហូបដោយដៃនៅលើ POS'
                        : 'Allow manually editing item prices on POS checkout'}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={permissionsForm.can_override_price}
                    onClick={() =>
                      setPermissionsForm((prev) => ({ ...prev, can_override_price: !prev.can_override_price }))
                    }
                    className={`w-11 h-6 shrink-0 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ease-in-out ${permissionsForm.can_override_price ? 'bg-emerald-600' : 'bg-zinc-300 dark:bg-zinc-700'
                      }`}
                  >
                    <div
                      className={`bg-white w-4 h-4 rounded-full shadow-xs transition-transform duration-200 ease-in-out ${permissionsForm.can_override_price ? 'translate-x-5' : 'translate-x-0'
                        }`}
                    />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-900">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isSavingPermissions}
                  onClick={closePermissions}
                  className="rounded-full text-xs font-medium px-4 py-2 border-zinc-200 dark:border-zinc-800"
                >
                  {language === 'km' ? 'បោះបង់' : 'Cancel'}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={
                    isSavingPermissions ||
                    (!!permissionsStaff &&
                      Boolean(permissionsForm.can_void_item) ===
                      Boolean(permissionsStaff.pos_permissions?.can_void_item) &&
                      Boolean(permissionsForm.can_cancel_order) ===
                      Boolean(permissionsStaff.pos_permissions?.can_cancel_order) &&
                      Boolean(permissionsForm.can_override_price) ===
                      Boolean(permissionsStaff.pos_permissions?.can_override_price))
                  }
                  onClick={handleSavePermissions}
                  className="rounded-full text-xs font-semibold px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {isSavingPermissions ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                  ) : null}
                  {language === 'km' ? 'រក្សាទុកការកំណត់' : 'Save Permissions'}
                </Button>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Three-Dot Row Actions Popover */}
      {openActionMenu && (() => {
        const { staff, anchorRect } = openActionMenu
        const menuStyle = getAnchoredModalStyle(anchorRect, 250)
        const statusUpper = (staff.status || '').toUpperCase()
        const isInvited = statusUpper === 'INVITED'
        const isSuspended = statusUpper === 'SUSPENDED'
        const isBusy = busyActionStaffId === staff.id
        return (
          <div className="fixed inset-0 z-50">
            <div
              className="fixed inset-0 bg-transparent"
              onClick={() => setOpenActionMenu(null)}
            />
            <div
              style={menuStyle}
              className="bg-white dark:bg-zinc-950 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-1.5 shadow-xl shadow-zinc-900/12 dark:shadow-black/50 z-10 space-y-0.5"
            >
              <button
                type="button"
                onClick={() => {
                  setEditAnchorRect(anchorRect)
                  setEditStaffTarget(staff)
                  setEditError(null)
                  setEditForm({
                    full_name: staff.full_name || '',
                    phone: staff.phone || '',
                    role: (staff.role?.toUpperCase() as StaffMember['role']) || 'WAITER',
                    branch_id: staff.branch_id || '',
                    pin_code: staff.pos_pin ? staff.pos_pin.slice(0, 4) : '',
                  })
                  setOpenActionMenu(null)
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
              >
                <EditStaffBrandIcon className="w-[18px] h-[18px] shrink-0" />
                <span>{language === 'km' ? 'កែសម្រួលបុគ្គលិក' : 'Edit Staff'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPinAnchorRect(anchorRect)
                  setPinStaffTarget(staff)
                  setPinError(null)
                  setPinInput(staff.pos_pin ? staff.pos_pin.slice(0, 4) : '')
                  setOpenActionMenu(null)
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
              >
                <SetPinBrandIcon className="w-[18px] h-[18px] shrink-0" />
                <span>
                  {staff.pos_pin
                    ? language === 'km'
                      ? 'ប្តូរលេខកូដ POS PIN'
                      : 'Reset POS PIN'
                    : language === 'km'
                      ? 'កំណត់លេខកូដ POS PIN'
                      : 'Set POS PIN'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const isLead = staff.is_owner || staff.role === 'OWNER' || staff.role === 'MANAGER'
                  setPermissionsAnchorRect(anchorRect)
                  setPermissionsStaff(staff)
                  setPermissionsForm({
                    can_void_item: staff.pos_permissions?.can_void_item ?? isLead,
                    can_cancel_order: staff.pos_permissions?.can_cancel_order ?? isLead,
                    can_override_price: staff.pos_permissions?.can_override_price ?? isLead,
                  })
                  setOpenActionMenu(null)
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
              >
                <PosPermissionsBrandIcon className="w-[18px] h-[18px] shrink-0" />
                <span>{language === 'km' ? 'សិទ្ធិគ្រប់គ្រងការកម្ម៉ង់ (POS)' : 'Order Permissions'}</span>
              </button>

              {isInvited && staff.email && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleResendInvite(staff)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <ResendInviteBrandIcon className="w-[18px] h-[18px] shrink-0" />
                  <span>{language === 'km' ? 'ផ្ញើការអញ្ជើញឡើងវិញ' : 'Resend Invite'}</span>
                </button>
              )}

              {!staff.is_owner && (
                <>
                  <div className="my-1 border-t border-zinc-100 dark:border-zinc-800" />
                  {!isInvited && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleStaffStatus(staff)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs sm:text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 ${isSuspended
                        ? 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30'
                        : 'text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30'
                        }`}
                    >
                      <StaffStatusBrandIcon active={isSuspended} className="w-[18px] h-[18px] shrink-0" />
                      <span>
                        {isSuspended
                          ? language === 'km'
                            ? 'បើកដំណើរការឡើងវិញ'
                            : 'Activate Staff'
                          : language === 'km'
                            ? 'ផ្អាកដំណើរការបុគ្គលិក'
                            : 'Deactivate Staff'}
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteConfirmTarget({ staff, anchorRect })
                      setOpenActionMenu(null)
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs sm:text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                  >
                    <DeleteStaffBrandIcon className="w-[18px] h-[18px] shrink-0" />
                    <span>{language === 'km' ? 'លុបគណនី' : 'Delete Staff'}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        )
      })()}

      {/* Modal: Edit Staff Member */}
      {editStaffTarget && (() => {
        const anchoredStyle = getAnchoredModalStyle(editAnchorRect, 440)
        const closeEdit = () => {
          if (isSavingEdit) return
          setEditStaffTarget(null)
          setEditAnchorRect(null)
        }
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div
              className={`fixed inset-0 transition-opacity ${anchoredStyle ? 'bg-black/20' : 'bg-black/50 backdrop-blur-xs'}`}
              onClick={closeEdit}
            />
            <form
              onSubmit={handleSaveEditStaff}
              style={anchoredStyle}
              className={`relative w-full max-w-md bg-white dark:bg-zinc-950 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-7 space-y-5 z-10 modal-dialog-animate ${anchoredStyle ? 'shadow-2xl shadow-zinc-900/15 dark:shadow-black/50' : 'my-auto shadow-2xl'}`}
            >
              <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-900">
                <div className="flex items-center gap-2.5">
                  <EditStaffBrandIcon />
                  <div>
                    <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">
                      {language === 'km' ? 'កែសម្រួលព័ត៌មានបុគ្គលិក' : 'Edit Staff Member'}
                    </h3>
                    <p className="text-xs text-zinc-500 truncate">
                      {editStaffTarget.email || editStaffTarget.full_name}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeEdit}
                  disabled={isSavingEdit}
                  className="p-1 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {editError && (
                <div className="px-3.5 py-2.5 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 text-xs text-red-600 dark:text-red-400">
                  {editError}
                </div>
              )}

              <div className="space-y-4 py-1">
                <div>
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1.5">
                    {language === 'km' ? 'ឈ្មោះពេញ' : 'Full Name'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.full_name}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, full_name: e.target.value }))}
                    placeholder={language === 'km' ? 'បញ្ចូលឈ្មោះពេញរបស់បុគ្គលិក' : 'Enter staff full name'}
                    className="w-full px-4 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-transparent text-sm focus:outline-none focus:border-emerald-600 transition-all"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1.5">
                    {language === 'km' ? 'លេខទូរស័ព្ទ' : 'Phone Number'}
                  </label>
                  <input
                    type="text"
                    value={editForm.phone}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, phone: e.target.value }))}
                    placeholder={language === 'km' ? 'បញ្ចូលលេខទូរស័ព្ទទំនាក់ទំនង' : 'Enter contact phone number'}
                    className="w-full px-4 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-transparent text-sm focus:outline-none focus:border-emerald-600 transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1.5">
                      {language === 'km' ? 'តួនាទី' : 'Role'}
                    </label>
                    {editStaffTarget.is_owner ? (
                      <div className="px-4 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-500">
                        {language === 'km' ? 'ម្ចាស់ហាង (Owner)' : 'Owner'}
                      </div>
                    ) : (
                      <Select
                        value={editForm.role}
                        onChange={(val) =>
                          setEditForm((prev) => ({ ...prev, role: val as StaffMember['role'] }))
                        }
                        size="md"
                        className="w-full"
                        triggerClassName="px-4 py-2.5 rounded-full"
                        ariaLabel={language === 'km' ? 'តួនាទី' : 'Role'}
                        options={[
                          { value: 'WAITER', label: language === 'km' ? 'អ្នករត់តុ (Waiter)' : 'Waiter' },
                          { value: 'CASHIER', label: language === 'km' ? 'បេឡា (Cashier)' : 'Cashier' },
                          { value: 'KITCHEN', label: language === 'km' ? 'ចុងភៅ (Kitchen)' : 'Kitchen' },
                          { value: 'MANAGER', label: language === 'km' ? 'អ្នកគ្រប់គ្រង (Manager)' : 'Manager' },
                          { value: 'INVENTORY', label: language === 'km' ? 'ស្តុក (Inventory)' : 'Inventory' },
                        ]}
                      />
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1.5">
                      {language === 'km' ? 'កូដ POS PIN (៤ ខ្ទង់)' : 'POS PIN (4 digits)'}
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={editForm.pin_code}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          pin_code: e.target.value.replace(/\D/g, '').slice(0, 4),
                        }))
                      }
                      placeholder={language === 'km' ? 'លេខ PIN ៤ ខ្ទង់' : '4-digit PIN'}
                      className="w-full px-4 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-transparent text-sm font-mono tracking-widest focus:outline-none focus:border-emerald-600 transition-all"
                    />
                  </div>
                </div>

                {branches.length > 0 && (
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1.5">
                      {language === 'km' ? 'សាខា' : 'Branch'}
                    </label>
                    <Select
                      value={editForm.branch_id}
                      onChange={(val) => setEditForm((prev) => ({ ...prev, branch_id: val }))}
                      size="md"
                      className="w-full"
                      triggerClassName="px-4 py-2.5 rounded-full"
                      ariaLabel={language === 'km' ? 'សាខា' : 'Branch'}
                      options={[
                        { value: '', label: language === 'km' ? 'គ្រប់សាខា' : 'All Branches' },
                        ...branches.map((b) => ({
                          value: b.id,
                          label: language === 'km' ? b.name_km || b.name_en : b.name_en,
                        })),
                      ]}
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-zinc-100 dark:border-zinc-900">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isSavingEdit}
                  onClick={closeEdit}
                  className="rounded-full text-xs font-medium px-4 py-2 border-zinc-200 dark:border-zinc-800"
                >
                  {language === 'km' ? 'បោះបង់' : 'Cancel'}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={
                    isSavingEdit ||
                    (!!editStaffTarget &&
                      editForm.full_name.trim() === (editStaffTarget.full_name || '').trim() &&
                      editForm.phone.trim() === (editStaffTarget.phone || '').trim() &&
                      editForm.role === editStaffTarget.role &&
                      (editForm.branch_id || '') === (editStaffTarget.branch_id || '') &&
                      editForm.pin_code.trim() === (editStaffTarget.pos_pin || '').trim())
                  }
                  className="rounded-full text-xs font-semibold px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {isSavingEdit ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : null}
                  {language === 'km' ? 'រក្សាទុក' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </div>
        )
      })()}

      {/* Modal: Quick Set / Reset POS PIN */}
      {pinStaffTarget && (() => {
        const anchoredStyle = getAnchoredModalStyle(pinAnchorRect, 360)
        const closePin = () => {
          if (isSavingPin) return
          setPinStaffTarget(null)
          setPinAnchorRect(null)
        }
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className={`fixed inset-0 transition-opacity ${anchoredStyle ? 'bg-black/20' : 'bg-black/50 backdrop-blur-xs'}`}
              onClick={closePin}
            />
            <form
              onSubmit={handleSaveQuickPin}
              style={anchoredStyle}
              className="relative w-full max-w-sm bg-white dark:bg-zinc-950 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-4 z-10 shadow-2xl shadow-zinc-900/15 dark:shadow-black/50 modal-dialog-animate"
            >
              <div className="flex items-center justify-between pb-2.5 border-b border-zinc-100 dark:border-zinc-900">
                <div className="flex items-center gap-2.5">
                  <SetPinBrandIcon />
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-zinc-900 dark:text-zinc-100">
                      {language === 'km' ? 'កំណត់លេខកូដ POS PIN' : 'Set POS PIN'}
                    </h3>
                    <p className="text-xs text-zinc-500 truncate">{pinStaffTarget.full_name}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closePin}
                  disabled={isSavingPin}
                  className="p-1 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {pinError && (
                <div className="px-3 py-2 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 text-xs text-red-600 dark:text-red-400">
                  {pinError}
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1.5">
                  {language === 'km' ? 'លេខកូដ PIN ៤ ខ្ទង់ (ទុកទទេដើម្បីលុប)' : '4-digit PIN (leave blank to clear)'}
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  autoFocus
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))
                    if (pinError) setPinError(null)
                  }}
                  placeholder={language === 'km' ? 'លេខ PIN ៤ ខ្ទង់' : '4-digit PIN'}
                  className="w-full px-4 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-transparent text-center text-base font-mono tracking-[0.4em] focus:outline-none focus:border-emerald-600 transition-all"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-900">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isSavingPin}
                  onClick={closePin}
                  className="rounded-full text-xs font-medium px-4 py-2 border-zinc-200 dark:border-zinc-800"
                >
                  {language === 'km' ? 'បោះបង់' : 'Cancel'}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={
                    isSavingPin ||
                    (!!pinStaffTarget && pinInput.trim() === (pinStaffTarget.pos_pin || '').trim())
                  }
                  className="rounded-full text-xs font-semibold px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {isSavingPin ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : null}
                  {language === 'km' ? 'រក្សាទុក PIN' : 'Save PIN'}
                </Button>
              </div>
            </form>
          </div>
        )
      })()}

      {/* Delete Staff Confirmation Container */}
      {deleteConfirmTarget && (() => {
        const anchoredStyle = getAnchoredModalStyle(deleteConfirmTarget.anchorRect, 360)
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-black/20 transition-opacity"
              onClick={() => !isDeletingStaff && setDeleteConfirmTarget(null)}
            />
            <div
              style={anchoredStyle}
              className="relative w-full max-w-sm bg-white dark:bg-zinc-950 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-4 z-10 shadow-2xl shadow-zinc-900/15 dark:shadow-black/50 modal-dialog-animate"
            >
              <div className="flex items-start gap-3">
                <DeleteStaffBrandIcon className="w-6 h-6 shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
                    {language === 'km' ? 'បញ្ជាក់ការលុបបុគ្គលិក' : 'Confirm Delete Staff'}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    {language === 'km'
                      ? `តើអ្នកប្រាកដជាចង់លុប "${deleteConfirmTarget.staff.full_name}" ចេញពីប្រព័ន្ធមែនទេ?`
                      : `Are you sure you want to remove "${deleteConfirmTarget.staff.full_name}"?`}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-900">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isDeletingStaff}
                  onClick={() => setDeleteConfirmTarget(null)}
                  className="rounded-full text-xs font-medium px-4 py-2 border-zinc-200 dark:border-zinc-800"
                >
                  {language === 'km' ? 'បោះបង់' : 'Cancel'}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={isDeletingStaff}
                  onClick={handleConfirmDeleteStaff}
                  className="rounded-full text-xs font-semibold px-4 py-2 bg-red-600 hover:bg-red-700 text-white shadow-md shadow-red-950/20"
                >
                  {isDeletingStaff ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : null}
                  {language === 'km' ? 'លុបបុគ្គលិក' : 'Delete'}
                </Button>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Anchored Column Filter Popover */}
      {activeFilterMenu && (() => {
        const { col, anchorRect } = activeFilterMenu
        const menuStyle = getAnchoredModalStyle(anchorRect, 240)
        return (
          <div className="fixed inset-0 z-50">
            <div
              className="fixed inset-0 bg-transparent"
              onClick={() => setActiveFilterMenu(null)}
            />
            <div
              style={menuStyle}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-3 space-y-2.5 shadow-2xl shadow-zinc-950/20 dark:shadow-black/60 modal-dialog-animate z-10"
            >
              {col === 'staff' && (
                <>
                  <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
                    {language === 'km' ? 'តម្រងតាមឈ្មោះបុគ្គលិក' : 'Filter by staff name'}
                  </label>
                  <input
                    type="text"
                    autoFocus
                    value={colFilters.staff}
                    onChange={(e) => setColFilters((prev) => ({ ...prev, staff: e.target.value }))}
                    placeholder={language === 'km' ? 'ស្វែងរកតាមឈ្មោះ…' : 'Search by name…'}
                    className="w-full px-3 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs outline-none focus:border-emerald-500"
                  />
                  <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-300 pt-1">
                    {language === 'km' ? 'តម្រងតាមតួនាទី' : 'Filter by role'}
                  </label>
                  <Select
                    value={colFilters.role}
                    onChange={(val) => setColFilters((prev) => ({ ...prev, role: val }))}
                    size="sm"
                    className="w-full"
                    ariaLabel={language === 'km' ? 'តម្រងតួនាទី' : 'Filter role'}
                    options={[
                      { value: 'all', label: language === 'km' ? 'តួនាទីទាំងអស់' : 'All Roles' },
                      { value: 'OWNER', label: language === 'km' ? 'ម្ចាស់ហាង (Owner)' : 'Owner' },
                      { value: 'MANAGER', label: language === 'km' ? 'អ្នកគ្រប់គ្រង (Manager)' : 'Manager' },
                      { value: 'CASHIER', label: language === 'km' ? 'បេឡា (Cashier)' : 'Cashier' },
                      { value: 'WAITER', label: language === 'km' ? 'អ្នករត់តុ (Waiter)' : 'Waiter' },
                      { value: 'KITCHEN', label: language === 'km' ? 'ចុងភៅ (Kitchen)' : 'Kitchen' },
                    ]}
                  />
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setColFilters((prev) => ({ ...prev, staff: '', role: 'all' }))}
                      className="text-[11px] font-medium text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
                    >
                      {language === 'km' ? 'សម្អាត' : 'Clear'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveFilterMenu(null)}
                      className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                    >
                      {language === 'km' ? 'រួចរាល់' : 'Done'}
                    </button>
                  </div>
                </>
              )}

              {col === 'email' && (
                <>
                  <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
                    {language === 'km' ? 'តម្រងតាមអ៊ីមែល' : 'Filter by email'}
                  </label>
                  <input
                    type="text"
                    autoFocus
                    value={colFilters.email}
                    onChange={(e) => setColFilters((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder={language === 'km' ? 'បញ្ចូលអ៊ីមែលដើម្បីតម្រង…' : 'Filter email address…'}
                    className="w-full px-3 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs outline-none focus:border-emerald-500"
                  />
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setColFilters((prev) => ({ ...prev, email: '' }))}
                      className="text-[11px] font-medium text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
                    >
                      {language === 'km' ? 'សម្អាត' : 'Clear'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveFilterMenu(null)}
                      className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                    >
                      {language === 'km' ? 'រួចរាល់' : 'Done'}
                    </button>
                  </div>
                </>
              )}

              {col === 'phone' && (
                <>
                  <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
                    {language === 'km' ? 'តម្រងតាមលេខទូរស័ព្ទ' : 'Filter by phone'}
                  </label>
                  <input
                    type="text"
                    autoFocus
                    value={colFilters.phone}
                    onChange={(e) => setColFilters((prev) => ({ ...prev, phone: e.target.value }))}
                    placeholder={language === 'km' ? 'បញ្ចូលលេខទូរស័ព្ទដើម្បីតម្រង…' : 'Filter phone number…'}
                    className="w-full px-3 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-xs outline-none focus:border-emerald-500"
                  />
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setColFilters((prev) => ({ ...prev, phone: '' }))}
                      className="text-[11px] font-medium text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
                    >
                      {language === 'km' ? 'សម្អាត' : 'Clear'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveFilterMenu(null)}
                      className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                    >
                      {language === 'km' ? 'រួចរាល់' : 'Done'}
                    </button>
                  </div>
                </>
              )}

              {col === 'branch' && (
                <>
                  <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
                    {language === 'km' ? 'តម្រងតាមសាខា' : 'Filter by branch'}
                  </label>
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setColFilters((prev) => ({ ...prev, branch: 'all' }))
                        setActiveFilterMenu(null)
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                        colFilters.branch === 'all'
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-semibold'
                          : 'hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      {language === 'km' ? 'សាខាទាំងអស់' : 'All Branches'}
                    </button>
                    {branches.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setColFilters((prev) => ({ ...prev, branch: b.id }))
                          setActiveFilterMenu(null)
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer truncate ${
                          colFilters.branch === b.id
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-semibold'
                            : 'hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                        }`}
                      >
                        {language === 'km' ? b.name_km || b.name_en : b.name_en}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {col === 'pin' && (
                <>
                  <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
                    {language === 'km' ? 'តម្រងតាមស្ថានភាព PIN' : 'Filter by PIN status'}
                  </label>
                  <div className="space-y-1">
                    {(
                      [
                        { value: 'all', label: language === 'km' ? 'ទាំងអស់' : 'All' },
                        { value: 'set', label: language === 'km' ? 'បានកំណត់ PIN' : 'PIN Set' },
                        { value: 'unset', label: language === 'km' ? 'មិនទាន់កំណត់ (None)' : 'Not Set (None)' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setColFilters((prev) => ({ ...prev, pin: opt.value }))
                          setActiveFilterMenu(null)
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                          colFilters.pin === opt.value
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-semibold'
                            : 'hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )
      })()}

      {/* Modal: Invitation Link Created (POST /members/invite result) */}
      {createdInvite && (
        <StaffInvitationSuccessModal
          invite={createdInvite}
          branchName={branches.find((b) => b.id === createdInvite.organization_id)?.name_en}
          onClose={() => setCreatedInvite(null)}
        />
      )}
    </div>
  )
}
