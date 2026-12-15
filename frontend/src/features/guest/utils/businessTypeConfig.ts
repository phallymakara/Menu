import type { BusinessType } from '@/features/onboarding/types/onboarding.types'
import type { CourseStage } from '../types/guest.types'

export interface GuestStorePreset {
  type: BusinessType
  showCallWaiter: boolean
  showSpicyVegBadges: boolean
  payFirstFlow: boolean
  showPickupStatusBar: boolean
  compactSingleModifiers: boolean
  defaultCourseStage: CourseStage
  cardAspectClass: string
  badgeEn: string
  badgeKm: string
  searchPlaceholderEn: string
  searchPlaceholderKm: string
  billActionEn: string
  billActionKm: string
  submitOrderEn: string
  submitOrderKm: string
  orderSuccessEn: string
  orderSuccessKm: string
  notesPlaceholderEn: string
  notesPlaceholderKm: string
  emptyMenuDescEn: string
  emptyMenuDescKm: string
}

const PRESETS: Record<BusinessType, GuestStorePreset> = {
  RESTAURANT: {
    type: 'RESTAURANT',
    showCallWaiter: true,
    showSpicyVegBadges: true,
    payFirstFlow: false,
    showPickupStatusBar: false,
    compactSingleModifiers: false,
    defaultCourseStage: 'MAINS',
    cardAspectClass: 'aspect-[4/3]',
    badgeEn: 'Dine-In',
    badgeKm: 'ទទួលទានក្នុងហាង',
    searchPlaceholderEn: 'Search food or drinks...',
    searchPlaceholderKm: 'ស្វែងរកមុខម្ហូប ឬភេសជ្ជៈ...',
    billActionEn: 'Bill',
    billActionKm: 'គិតប្រាក់',
    submitOrderEn: 'Send to Kitchen',
    submitOrderKm: 'បញ្ជូនទៅផ្ទះបាយ',
    orderSuccessEn: 'Order submitted to kitchen!',
    orderSuccessKm: 'បានបញ្ជូនការកុម្ម៉ង់ទៅផ្ទះបាយ!',
    notesPlaceholderEn: 'Enter special instructions...',
    notesPlaceholderKm: 'បញ្ចូលចំណាំបន្ថែមលើមុខម្ហូប...',
    emptyMenuDescEn: 'No items are available right now. Please ask our staff for assistance.',
    emptyMenuDescKm: 'ភោជនីយដ្ឋានមិនទាន់បានបញ្ចូលមុខម្ហូបនៅឡើយទេ។ សូមទាក់ទងបុគ្គលិកបម្រើផ្ទាល់។',
  },
  CAFE: {
    type: 'CAFE',
    showCallWaiter: true,
    showSpicyVegBadges: false,
    payFirstFlow: true,
    showPickupStatusBar: true,
    compactSingleModifiers: true,
    defaultCourseStage: 'DRINKS',
    cardAspectClass: 'aspect-square',
    badgeEn: 'Café & Beverage',
    badgeKm: 'ហាងកាហ្វេ និងភេសជ្ជៈ',
    searchPlaceholderEn: 'Search coffee, tea, or drinks...',
    searchPlaceholderKm: 'ស្វែងរកកាហ្វេ តែ ឬភេសជ្ជៈ...',
    billActionEn: 'Bill',
    billActionKm: 'គិតប្រាក់',
    submitOrderEn: 'Place Drink Order',
    submitOrderKm: 'កុម្ម៉ង់ភេសជ្ជៈ',
    orderSuccessEn: 'Drink order sent to barista!',
    orderSuccessKm: 'បានបញ្ជូនការកុម្ម៉ង់ទៅបារីស្តា!',
    notesPlaceholderEn: 'Ice, sugar, milk preference...',
    notesPlaceholderKm: 'កម្រិតទឹកកក ស្ករ ឬចំណាំផ្សេងៗ...',
    emptyMenuDescEn: 'Our drink menu is being updated. Please check with the barista at the counter.',
    emptyMenuDescKm: 'ម៉ឺនុយភេសជ្ជៈកំពុងរៀបចំ។ សូមសាកសួរបុគ្គលិកនៅបញ្ជរ។',
  },
  BAKERY: {
    type: 'BAKERY',
    showCallWaiter: true,
    showSpicyVegBadges: false,
    payFirstFlow: true,
    showPickupStatusBar: true,
    compactSingleModifiers: false,
    defaultCourseStage: 'DESSERTS',
    cardAspectClass: 'aspect-[4/3]',
    badgeEn: 'Bakery & Pastry',
    badgeKm: 'ហាងនំប៉័ង',
    searchPlaceholderEn: 'Search pastries, bread, or cakes...',
    searchPlaceholderKm: 'ស្វែងរកនំប៉័ង ឬនំខេក...',
    billActionEn: 'Bill',
    billActionKm: 'គិតប្រាក់',
    submitOrderEn: 'Place Bakery Order',
    submitOrderKm: 'កុម្ម៉ង់នំ',
    orderSuccessEn: 'Order received! Preparing your items.',
    orderSuccessKm: 'បានទទួលការកុម្ម៉ង់! កំពុងរៀបចំជូនលោកអ្នក។',
    notesPlaceholderEn: 'Slice, warm up, or box note...',
    notesPlaceholderKm: 'កាត់ កម្ដៅ ឬវេចខ្ចប់ប្រអប់...',
    emptyMenuDescEn: 'Fresh items are being prepared. Please ask at the bakery counter.',
    emptyMenuDescKm: 'នំស្រស់ៗកំពុងរៀបចំ។ សូមសាកសួរបុគ្គលិកនៅបញ្ជរ។',
  },
}

/** Returns the customer-facing UI and workflow preset for a business type. */
export function getGuestStorePreset(businessType: BusinessType): GuestStorePreset {
  return PRESETS[businessType] ?? PRESETS.RESTAURANT
}
