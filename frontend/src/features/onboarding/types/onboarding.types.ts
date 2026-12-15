export type BusinessType = 'RESTAURANT' | 'CAFE' | 'BAKERY'

/** Normalizes stored/legacy business_type strings to one of the 3 active types. */
export function normalizeBusinessType(value?: string | null): BusinessType {
  const upper = (value || '').trim().toUpperCase()
  if (upper === 'CAFE' || upper === 'DRINK_SHOP') return 'CAFE'
  if (upper === 'BAKERY') return 'BAKERY'
  return 'RESTAURANT'
}

/** Returns the default payment timing for a business type (True = Pay First, False = Pay Later). */
export function getDefaultPayFirstForBusinessType(value?: string | null): boolean {
  const normalized = normalizeBusinessType(value)
  return normalized === 'CAFE' || normalized === 'BAKERY'
}

export interface BusinessProfileForm {
  business_type: BusinessType
  name_en: string
  name_km: string
  logo_url?: string | null
  description?: string
  base_currency: 'USD' | 'KHR'
  exchange_rate: number
  tax_percentage: number
  is_tax_inclusive: boolean
  service_charge_percentage: number
  is_service_charge_inclusive: boolean
}

export interface BranchForm {
  name_en: string
  name_km: string
  branch_code: string
  phone: string
  address: string
  opening_time: string
  closing_time: string
  bakong_account_id: string
  bakong_merchant_name: string
  bakong_acquiring_bank: string
}

export interface DiningAreaItem {
  id: string
  name_en: string
  name_km: string
  tables_count: number
  default_capacity: number
  table_prefix: string
}

export interface GeneratedTable {
  id: string
  table_number: string
  area_name: string
  capacity: number
  qr_token: string
}
