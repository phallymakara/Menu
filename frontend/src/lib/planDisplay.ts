export function calcAnnualPrice(monthly: number): number {
  return Math.round(monthly * 12 * 0.95 * 100) / 100
}

export interface PlanLike {
  code?: string
  max_branches: number
  max_staff: number
  feature_flags?: unknown
}

export function getPlanFeatures(
  plan: PlanLike,
  isKm: boolean
): string[] {
  const flags = (plan.feature_flags as Record<string, boolean> | null) || {}
  const features: string[] = []

  if (plan.max_branches === -1) {
    features.push(isKm ? 'សាខាគ្មានដែនកំណត់' : 'Unlimited Branch Outlets')
  } else {
    features.push(isKm ? `រហូតដល់ ${plan.max_branches} សាខា` : `Up to ${plan.max_branches} Branch Outlets`)
  }

  if (plan.max_staff === -1) {
    features.push(isKm ? 'គណនីបុគ្គលិកមិនកំណត់' : 'Unlimited Staff Accounts')
  } else {
    features.push(isKm ? `បុគ្គលិករហូតដល់ ${plan.max_staff} នាក់` : `Up to ${plan.max_staff} Staff Accounts`)
  }

  if (flags.qr_ordering ?? flags.has_qr_ordering) {
    features.push(isKm ? 'មីនុយ QR ពីរសភា & ភ្ញៀវកុម្ម៉ង់ផ្ទាល់ខ្លួន' : 'Bilingual Digital QR Menu & Self-Ordering')
  }
  if (flags.khqr ?? flags.has_khqr) {
    features.push(isKm ? 'ទូទាត់បាគង KHQR ស្វ័យប្រវត្តិ' : 'Dynamic Bakong KHQR Payments')
  }
  if (flags.kds ?? flags.has_kds) {
    features.push(isKm ? 'ប្រព័ន្ធអេក្រង់ផ្ទះបាយ (KDS)' : 'Kitchen Display System (KDS)')
  }
  if (flags.analytics ?? flags.has_analytics) {
    features.push(isKm ? 'ការវិភាគកម្រិតខ្ពស់ & របាយការណ៍លក់' : 'Advanced Analytics & Sales Reports')
  }
  if (flags.inventory ?? flags.has_inventory) {
    features.push(isKm ? 'គ្រប់គ្រងស្តុកតាមសាខា & ការជូនដំណឹង' : 'Multi-Branch Inventory & Stock Alerts')
  }
  if (flags.multi_branch ?? flags.multi_branch_reports ?? flags.has_multi_branch) {
    features.push(isKm ? 'បណ្តាញពហុសាខា & របាយការណ៍រួម' : 'Multi-Branch Network & Centralized Reports')
  }
  if (flags.promotions) {
    features.push(isKm ? 'ប្រព័ន្ធប្រូម៉ូសិន & បញ្ចុះតម្លៃ' : 'Promotions & Discounts Engine')
  }
  if (flags.api_access ?? flags.has_api_access) {
    features.push(isKm ? 'ការតភ្ជាប់ API & Webhooks' : 'Direct REST API & Webhooks Access')
  }

  return features
}
