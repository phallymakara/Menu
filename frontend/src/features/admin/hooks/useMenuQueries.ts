import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api-client'
import { unwrap } from '@/lib/api-error'
import type { components } from '@/types/api'
import type { ModifierGroup } from '../types/admin.types'

export type CategoryResponse = components['schemas']['CategoryResponse']
export type MenuItemResponse = components['schemas']['MenuItemResponse']
export type MenuItemCreate = components['schemas']['MenuItemCreate']
export type MenuItemUpdate = components['schemas']['MenuItemUpdate']
export type CategoryCreate = components['schemas']['CategoryCreate']
export type CategoryUpdate = components['schemas']['CategoryUpdate']
export type CategoryReorderRequest = components['schemas']['CategoryReorderRequest']
export type ModifierGroupDetailResponse = components['schemas']['ModifierGroupDetailResponse']
export type ModifierGroupUpdate = components['schemas']['ModifierGroupUpdate']
export type ModifierOptionResponse = components['schemas']['ModifierOptionResponse']
export type ModifierOptionUpdate = components['schemas']['ModifierOptionUpdate']

/** Largest page the items endpoint allows. Menus beyond this need real pagination. */
const MENU_ITEMS_PAGE_SIZE = 100

function requireBusinessId(businessId: string | null): string {
  if (!businessId) throw new Error('Business ID is required')
  return businessId
}

export function useCategories(businessId: string | null) {
  return useQuery({
    queryKey: ['categories', businessId],
    queryFn: async () =>
      unwrap(
        await apiFetch.GET('/api/v1/businesses/{business_id}/categories', {
          params: { path: { business_id: requireBusinessId(businessId) } },
        })
      ),
    enabled: !!businessId,
  })
}

export function useMenuItems(businessId: string | null) {
  return useQuery({
    queryKey: ['menu-items', businessId],
    queryFn: async () => {
      const page = unwrap(
        await apiFetch.GET('/api/v1/businesses/{business_id}/items', {
          params: {
            path: { business_id: requireBusinessId(businessId) },
            query: { page_size: MENU_ITEMS_PAGE_SIZE },
          },
        })
      )
      return page?.items ?? []
    },
    enabled: !!businessId,
  })
}

export function useMenuCategory(businessId: string | null, categoryId: string | null) {
  return useQuery({
    queryKey: ['category', businessId, categoryId],
    queryFn: async (): Promise<CategoryResponse> =>
      unwrap(
        await apiFetch.GET('/api/v1/businesses/{business_id}/categories/{category_id}', {
          params: {
            path: {
              business_id: requireBusinessId(businessId),
              category_id: categoryId!,
            },
          },
        })
      ),
    enabled: !!businessId && !!categoryId,
  })
}

export function useMenuItem(businessId: string | null, itemId: string | null) {
  return useQuery({
    queryKey: ['menu-item', businessId, itemId],
    queryFn: async (): Promise<MenuItemResponse> =>
      unwrap(
        await apiFetch.GET('/api/v1/businesses/{business_id}/items/{item_id}', {
          params: {
            path: {
              business_id: requireBusinessId(businessId),
              item_id: itemId!,
            },
          },
        })
      ),
    enabled: !!businessId && !!itemId,
  })
}

export function useCreateCategory(businessId: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CategoryCreate) =>
      unwrap(
        await apiFetch.POST('/api/v1/businesses/{business_id}/categories', {
          params: { path: { business_id: requireBusinessId(businessId) } },
          body: payload,
        })
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories', businessId] })
      queryClient.invalidateQueries({ queryKey: ['branch-published-menu', businessId] })
    },
  })
}

export function useUpdateCategory(businessId: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ categoryId, payload }: { categoryId: string; payload: CategoryUpdate }) =>
      unwrap(
        await apiFetch.PATCH('/api/v1/businesses/{business_id}/categories/{category_id}', {
          params: {
            path: { business_id: requireBusinessId(businessId), category_id: categoryId },
          },
          body: payload,
        })
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories', businessId] })
      queryClient.invalidateQueries({ queryKey: ['branch-published-menu', businessId] })
    },
  })
}

export function useDeleteCategory(businessId: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (categoryId: string) =>
      unwrap(
        await apiFetch.DELETE('/api/v1/businesses/{business_id}/categories/{category_id}', {
          params: {
            path: { business_id: requireBusinessId(businessId), category_id: categoryId },
          },
        })
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories', businessId] })
      queryClient.invalidateQueries({ queryKey: ['branch-published-menu', businessId] })
    },
  })
}

export function useCreateMenuItem(businessId: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: MenuItemCreate) =>
      unwrap(
        await apiFetch.POST('/api/v1/businesses/{business_id}/items', {
          params: { path: { business_id: requireBusinessId(businessId) } },
          body: payload,
        })
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menu-items', businessId] })
      queryClient.invalidateQueries({ queryKey: ['branch-published-menu', businessId] })
    },
  })
}

export function useUpdateMenuItem(businessId: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ itemId, payload }: { itemId: string; payload: MenuItemUpdate }) =>
      unwrap(
        await apiFetch.PATCH('/api/v1/businesses/{business_id}/items/{item_id}', {
          params: { path: { business_id: requireBusinessId(businessId), item_id: itemId } },
          body: payload,
        })
      ),
    onMutate: async ({ itemId, payload }) => {
      await queryClient.cancelQueries({ queryKey: ['menu-items', businessId] })
      await queryClient.cancelQueries({ queryKey: ['branch-published-menu', businessId] })

      const previousItems = queryClient.getQueryData<MenuItemResponse[]>(['menu-items', businessId])
      queryClient.setQueryData<MenuItemResponse[]>(['menu-items', businessId], (old) => {
        if (!old) return old
        return old.map((it) =>
          it.id === itemId
            ? {
                ...it,
                ...(payload.is_active != null ? { is_active: payload.is_active } : {}),
                ...(payload.name_en != null ? { name_en: payload.name_en } : {}),
                ...(payload.name_km !== undefined ? { name_km: payload.name_km } : {}),
                ...(payload.base_price != null ? { base_price: String(payload.base_price) } : {}),
              }
            : it
        )
      })

      return { previousItems }
    },
    onError: (_err, _vars, context) => {
      if (context?.previousItems) {
        queryClient.setQueryData(['menu-items', businessId], context.previousItems)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['menu-items', businessId] })
      queryClient.invalidateQueries({ queryKey: ['branch-published-menu', businessId] })
    },
  })
}

export function useDeleteMenuItem(businessId: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (itemId: string) =>
      unwrap(
        await apiFetch.DELETE('/api/v1/businesses/{business_id}/items/{item_id}', {
          params: { path: { business_id: requireBusinessId(businessId), item_id: itemId } },
        })
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menu-items', businessId] })
      queryClient.invalidateQueries({ queryKey: ['branch-published-menu', businessId] })
    },
  })
}

export function itemModifierGroupsQuery(businessId: string, itemId: string) {
  return queryOptions({
    queryKey: ['modifier-groups', businessId, itemId],
    queryFn: async () =>
      unwrap(
        await apiFetch.GET('/api/v1/businesses/{business_id}/items/{item_id}/modifier-groups', {
          params: { path: { business_id: businessId, item_id: itemId } },
        })
      ),
  })
}

export function useItemModifierGroups(businessId: string | null, itemId: string | null) {
  return useQuery({
    ...itemModifierGroupsQuery(businessId ?? '', itemId ?? ''),
    enabled: !!businessId && !!itemId,
  })
}

export function useAssignItemModifierGroups(businessId: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ itemId, modifierGroupIds }: { itemId: string; modifierGroupIds: string[] }) =>
      unwrap(
        await apiFetch.POST('/api/v1/businesses/{business_id}/items/{item_id}/modifier-groups', {
          params: { path: { business_id: requireBusinessId(businessId), item_id: itemId } },
          body: { group_ids: modifierGroupIds },
        })
      ),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['modifier-groups', businessId, vars.itemId] })
      queryClient.invalidateQueries({ queryKey: ['menu-items', businessId] })
    },
  })
}

/**
 * Persist options added in the item form. New options (local `opt_` IDs) are saved into
 * the item's first modifier group, which is created and attached when the item has none.
 */
export function useSaveItemOptions(businessId: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      itemId,
      modifierGroups,
    }: {
      itemId: string
      modifierGroups: ModifierGroup[]
    }) => {
      const business_id = requireBusinessId(businessId)
      const existingGroups = await queryClient.fetchQuery(
        itemModifierGroupsQuery(business_id, itemId)
      )
      const existingById = new Map(existingGroups.map((g) => [g.id, g]))
      const finalGroupIds: string[] = []

      for (let idx = 0; idx < modifierGroups.length; idx++) {
        const group = modifierGroups[idx]
        const isLocalGroup = group.id.startsWith('grp_') || group.id.startsWith('mg_')
        const minSel = group.is_required ? Math.max(1, group.min_selections || 1) : 0
        const maxSel = Math.max(minSel, group.max_selections || 20)

        let targetGroupId = group.id

        if (isLocalGroup) {
          const created = unwrap(
            await apiFetch.POST('/api/v1/businesses/{business_id}/modifier-groups', {
              params: { path: { business_id } },
              body: {
                name_en: group.name_en.trim() || group.name_km.trim() || 'Options',
                name_km: group.name_km.trim() || group.name_en.trim() || 'ជម្រើសបន្ថែម',
                min_selections: minSel,
                max_selections: maxSel,
                display_order: idx,
                is_active: true,
              },
            })
          )
          targetGroupId = created.id
        } else {
          await apiFetch.PATCH('/api/v1/businesses/{business_id}/modifier-groups/{group_id}', {
            params: { path: { business_id, group_id: targetGroupId } },
            body: {
              name_en: group.name_en.trim() || group.name_km.trim() || 'Options',
              name_km: group.name_km.trim() || group.name_en.trim() || 'ជម្រើសបន្ថែម',
              min_selections: minSel,
              max_selections: maxSel,
              display_order: idx,
            },
          })

          // Remove deleted options from existing group
          const prevOpts = existingById.get(targetGroupId)?.options ?? []
          const keptIds = new Set(group.options.map((o) => o.id))
          for (const prevOpt of prevOpts) {
            if (!keptIds.has(prevOpt.id)) {
              await apiFetch.DELETE(
                '/api/v1/businesses/{business_id}/modifier-groups/{group_id}/options/{option_id}',
                {
                  params: {
                    path: { business_id, group_id: targetGroupId, option_id: prevOpt.id },
                  },
                }
              )
            }
          }
        }

        finalGroupIds.push(targetGroupId)

        for (const opt of group.options) {
          if (opt.id.startsWith('opt_')) {
            unwrap(
              await apiFetch.POST(
                '/api/v1/businesses/{business_id}/modifier-groups/{group_id}/options',
                {
                  params: { path: { business_id, group_id: targetGroupId } },
                  body: {
                    name_en: opt.name_en,
                    name_km: opt.name_km || opt.name_en,
                    price: opt.price_usd,
                    is_default: opt.is_default || false,
                    is_active: true,
                  },
                }
              )
            )
          }
        }
      }

      const prevGroupIds = existingGroups.map((g) => g.id)
      const groupsChanged =
        prevGroupIds.length !== finalGroupIds.length ||
        finalGroupIds.some((id, i) => id !== prevGroupIds[i])

      if (groupsChanged) {
        unwrap(
          await apiFetch.POST('/api/v1/businesses/{business_id}/items/{item_id}/modifier-groups', {
            params: { path: { business_id, item_id: itemId } },
            body: { group_ids: finalGroupIds },
          })
        )
      }
    },
    onSuccess: (_, { itemId }) => {
      queryClient.invalidateQueries({ queryKey: ['modifier-groups', businessId, itemId] })
      queryClient.invalidateQueries({ queryKey: ['menu-items', businessId] })
      queryClient.invalidateQueries({ queryKey: ['branch-published-menu', businessId] })
    },
  })
}

/** Batch update display order for menu categories. */
export function useReorderCategories(businessId: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CategoryReorderRequest) =>
      unwrap(
        await apiFetch.PUT('/api/v1/businesses/{business_id}/categories/reorder', {
          params: { path: { business_id: requireBusinessId(businessId) } },
          body: payload,
        })
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories', businessId] })
    },
  })
}

/** Partially update a modifier option (price, name, active). */
export function useUpdateModifierOption(businessId: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      groupId,
      optionId,
      payload,
    }: {
      groupId: string
      optionId: string
      payload: ModifierOptionUpdate
    }) =>
      unwrap(
        await apiFetch.PATCH(
          '/api/v1/businesses/{business_id}/modifier-groups/{group_id}/options/{option_id}',
          {
            params: {
              path: {
                business_id: requireBusinessId(businessId),
                group_id: groupId,
                option_id: optionId,
              },
            },
            body: payload,
          }
        )
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['modifier-groups', businessId] })
    },
  })
}

/** Delete a modifier option from a modifier group. */
export function useDeleteModifierOption(businessId: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      groupId,
      optionId,
    }: {
      groupId: string
      optionId: string
    }) =>
      unwrap(
        await apiFetch.DELETE(
          '/api/v1/businesses/{business_id}/modifier-groups/{group_id}/options/{option_id}',
          {
            params: {
              path: {
                business_id: requireBusinessId(businessId),
                group_id: groupId,
                option_id: optionId,
              },
            },
          }
        )
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['modifier-groups', businessId] })
    },
  })
}

/** List reusable modifier groups with options for a business. */
export function useBusinessModifierGroups(businessId: string | null) {
  return useQuery({
    queryKey: ['modifier-groups-library', businessId],
    queryFn: async (): Promise<ModifierGroupDetailResponse[]> =>
      unwrap(
        await apiFetch.GET('/api/v1/businesses/{business_id}/modifier-groups', {
          params: { path: { business_id: requireBusinessId(businessId) } },
        })
      ),
    enabled: !!businessId,
  })
}

/** Get a single modifier group by ID. */
export function useModifierGroupDetail(businessId: string | null, groupId: string | null) {
  return useQuery({
    queryKey: ['modifier-group-detail', businessId, groupId],
    queryFn: async (): Promise<ModifierGroupDetailResponse> =>
      unwrap(
        await apiFetch.GET('/api/v1/businesses/{business_id}/modifier-groups/{group_id}', {
          params: {
            path: {
              business_id: requireBusinessId(businessId),
              group_id: groupId || '',
            },
          },
        })
      ),
    enabled: !!businessId && !!groupId,
  })
}

/** Update an existing modifier group. */
export function useUpdateModifierGroup(businessId: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      groupId,
      payload,
    }: {
      groupId: string
      payload: ModifierGroupUpdate
    }): Promise<ModifierGroupDetailResponse> =>
      unwrap(
        await apiFetch.PATCH('/api/v1/businesses/{business_id}/modifier-groups/{group_id}', {
          params: {
            path: {
              business_id: requireBusinessId(businessId),
              group_id: groupId,
            },
          },
          body: payload,
        })
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['modifier-groups-library', businessId] })
      queryClient.invalidateQueries({ queryKey: ['modifier-groups', businessId] })
    },
  })
}

/** Delete a modifier group and its options. */
export function useDeleteModifierGroup(businessId: string | null) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (groupId: string): Promise<void> => {
      const { error } = await apiFetch.DELETE(
        '/api/v1/businesses/{business_id}/modifier-groups/{group_id}',
        {
          params: {
            path: {
              business_id: requireBusinessId(businessId),
              group_id: groupId,
            },
          },
        }
      )
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['modifier-groups-library', businessId] })
      queryClient.invalidateQueries({ queryKey: ['modifier-groups', businessId] })
    },
  })
}

