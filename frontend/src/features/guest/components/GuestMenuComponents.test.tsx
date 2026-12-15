import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { GuestHeader } from './GuestHeader'
import { MenuItemCard } from './MenuItemCard'
import { ItemCustomizerModal } from './ItemCustomizerModal'
import { getGuestStorePreset } from '../utils/businessTypeConfig'
import { useLanguageStore } from '@/stores/useLanguageStore'
import { useGuestSessionStore } from '../stores/useGuestSessionStore'
import { useCartStore } from '../stores/useCartStore'
import type { MenuItem } from '../types/guest.types'

describe('GuestHeader & MenuItemCard', () => {
  beforeEach(() => {
    useLanguageStore.setState({ language: 'en' })
    useCartStore.setState({ items: [] })
    useGuestSessionStore.setState({
      table: {
        table_id: 'tbl-1',
        table_number: 'T-05',
        table_name: null,
        dining_area_name: null,
        business_id: 'biz-1',
        business_name: 'Secret Bistro Name',
        business_type: 'RESTAURANT',
        branch_id: 'br-1',
        branch_name: 'Main',
        exchange_rate: 4100,
        tax_percentage: 10,
        is_tax_inclusive: false,
        service_charge_percentage: 0,
        is_service_charge_inclusive: false,
        bakong_account_id: null,
        bakong_merchant_name: null,
      },
    })
  })

  it('hides business name in GuestHeader and opens My Orders when clicked', () => {
    const onOpenOrders = vi.fn()
    render(
      <GuestHeader
        searchQuery=""
        onSearchChange={vi.fn()}
        onRequestBill={vi.fn()}
        onCallWaiter={vi.fn()}
        hasActiveOrders={true}
        orderRoundsCount={2}
        onOpenOrders={onOpenOrders}
      />
    )

    expect(screen.queryByText('Secret Bistro Name')).not.toBeInTheDocument()
    expect(screen.getByText('Table T-05')).toBeInTheDocument()

    const myOrdersBtn = screen.getByRole('button', { name: 'My Orders' })
    fireEvent.click(myOrdersBtn)
    expect(onOpenOrders).toHaveBeenCalledTimes(1)
  })

  it('renders Sold Out badge and disables add button when item is unavailable', () => {
    const onSelect = vi.fn()
    const soldOutItem: MenuItem = {
      id: 'item-sold-out',
      category_id: 'cat-1',
      name_en: 'Kampot Crab',
      name_km: null,
      description_en: null,
      description_km: null,
      base_price_usd: 12,
      image_url: null,
      is_available: false,
      variants: [],
      modifier_groups: [],
    }

    render(<MenuItemCard item={soldOutItem} onSelect={onSelect} />)

    expect(screen.getByText('Sold Out')).toBeInTheDocument()
    const addBtn = screen.getByRole('button', { name: 'Sold Out' })
    expect(addBtn).toBeDisabled()
    fireEvent.click(addBtn)
    expect(onSelect).not.toHaveBeenCalled()
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  it('keeps Call Waiter visible for CAFE and renders single-select modifiers as compact pills', () => {
    const cafePreset = getGuestStorePreset('CAFE')
    render(
      <GuestHeader
        searchQuery=""
        onSearchChange={vi.fn()}
        onRequestBill={vi.fn()}
        onCallWaiter={vi.fn()}
        hasActiveOrders={false}
        storePreset={cafePreset}
      />
    )

    expect(screen.getByText(/Café & Beverage/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Call Waiter' })).toBeInTheDocument()

    const latteItem: MenuItem = {
      id: 'item-latte',
      category_id: 'cat-coffee',
      name_en: 'Iced Latte',
      name_km: null,
      description_en: null,
      description_km: null,
      base_price_usd: 3.5,
      image_url: null,
      is_available: true,
      variants: [],
      modifier_groups: [
        {
          id: 'mg-ice',
          name_en: 'Ice Level',
          name_km: null,
          selection_type: 'SINGLE',
          min_selections: 1,
          max_selections: 1,
          is_required: true,
          options: [
            { id: 'ice-50', name_en: '50% Ice', name_km: null, price_adjustment_usd: 0, is_default: false },
            { id: 'ice-100', name_en: '100% Ice', name_km: null, price_adjustment_usd: 0, is_default: true },
          ],
        },
      ],
    }

    render(
      <ItemCustomizerModal
        item={latteItem}
        isOpen={true}
        onClose={vi.fn()}
        storePreset={cafePreset}
      />
    )

    const ice50Btn = screen.getByRole('button', { name: '50% Ice' })
    expect(ice50Btn.className).toContain('rounded-full')
    fireEvent.click(ice50Btn)
    expect(ice50Btn.className).toContain('border-emerald-600')
  })

  it('keeps Call Waiter, Bill, and full-width modifier list for BAKERY', () => {
    const bakeryPreset = getGuestStorePreset('BAKERY')
    render(
      <GuestHeader
        searchQuery=""
        onSearchChange={vi.fn()}
        onRequestBill={vi.fn()}
        onCallWaiter={vi.fn()}
        hasActiveOrders={true}
        orderRoundsCount={1}
        onOpenOrders={vi.fn()}
        storePreset={bakeryPreset}
      />
    )

    expect(screen.getByText(/Bakery & Pastry/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Call Waiter' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bill' })).toBeInTheDocument()

    const pastryItem: MenuItem = {
      id: 'item-croissant',
      category_id: 'cat-pastry',
      name_en: 'Butter Croissant',
      name_km: null,
      description_en: null,
      description_km: null,
      base_price_usd: 2.5,
      image_url: null,
      is_available: true,
      variants: [],
      modifier_groups: [
        {
          id: 'mg-warm',
          name_en: 'Warm Up',
          name_km: null,
          selection_type: 'SINGLE',
          min_selections: 0,
          max_selections: 1,
          is_required: false,
          options: [
            { id: 'warm-yes', name_en: 'Warm it up', name_km: null, price_adjustment_usd: 0, is_default: false },
          ],
        },
      ],
    }

    render(
      <ItemCustomizerModal
        item={pastryItem}
        isOpen={true}
        onClose={vi.fn()}
        storePreset={bakeryPreset}
      />
    )

    const warmBtn = screen.getByRole('button', { name: 'Warm it up' })
    expect(warmBtn.className).toContain('w-full')
  })
})
