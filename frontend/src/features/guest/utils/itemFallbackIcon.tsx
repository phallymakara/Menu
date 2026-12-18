import type { FC } from 'react'
import {
  type BrandIconProps,
  GuestAlcoholBrandIcon,
  GuestBakeryBrandIcon,
  GuestBowlBrandIcon,
  GuestCoffeeBrandIcon,
  GuestColdDrinkBrandIcon,
  GuestDessertBrandIcon,
  GuestDishBrandIcon,
  GuestIceCreamBrandIcon,
  GuestSaladBrandIcon,
  GuestSnackBrandIcon,
  GuestSoupBrandIcon,
  GuestTeaBrandIcon,
} from '../components/GuestBrandIcons'

export interface ItemFallbackInput {
  name_en?: string | null
  name_km?: string | null
  category_id?: string | null
}

interface IconRule {
  icon: FC<BrandIconProps>
  enPattern: RegExp
  kmKeywords: string[]
}

/**
 * Ordered from most specific to most general so combined names
 * (e.g. "Matcha Ice Cream", "Matcha Cake", "Matcha Latte") pick the
 * most accurate category icon.
 */
const ICON_RULES: IconRule[] = [
  {
    icon: GuestIceCreamBrandIcon,
    enPattern: /\b(ice\s*cream|gelato|sorbet|sundae|soft\s*serve|bingsu|parfait|popsicle)\b/i,
    kmKeywords: ['ការ៉េម', 'ប៊ីងស៊ូ'],
  },
  {
    icon: GuestDessertBrandIcon,
    enPattern: /\b(cake|cheesecake|cupcake|brownie|tiramisu|tart|pudding|mousse|custard|macaron|dessert|desserts|sweet|sweets|crepe|churro|flan)\b/i,
    kmKeywords: ['បង្អែម', 'នំខេក', 'ខេក', 'ប្រោននី', 'ផាត់ឌីង'],
  },
  {
    icon: GuestAlcoholBrandIcon,
    enPattern: /\b(beer|lager|draft|draught|ale|ipa|stout|wine|cocktail|cocktails|whiskey|whisky|vodka|gin|rum|tequila|mojito|margarita|sake|soju|cider|alcohol|liquor|spirits)\b/i,
    kmKeywords: ['ស្រាបៀរ', 'ស្រា', 'កុកទែល'],
  },
  {
    icon: GuestSoupBrandIcon,
    enPattern: /\b(soup|soups|broth|tom\s*yum|tom\s*kha|congee|porridge|stew|hot\s*pot|hotpot|chowder|bisque)\b/i,
    kmKeywords: ['ស៊ុប', 'ស្ងោរ', 'សម្ល', 'ម្ជូរ', 'បបរ'],
  },
  {
    icon: GuestSaladBrandIcon,
    enPattern: /\b(salad|salads|slaw|coleslaw|caesar|greens|papaya\s*salad|som\s*tum)\b/i,
    kmKeywords: ['សាឡាដ', 'ញាំ', 'ភ្លា', 'បុកល្ហុង'],
  },
  {
    icon: GuestBowlBrandIcon,
    enPattern: /\b(rice|fried\s*rice|noodle|noodles|kuy\s*teav|pho|ramen|udon|pad\s*thai|pasta|spaghetti|vermicelli|macaroni|lok\s*lak|curry|amok|bibimbap|donburi|bowl|bowls)\b/i,
    kmKeywords: ['បាយ', 'មី', 'គុយទាវ', 'នំបញ្ចុក', 'លតឆា', 'ហ្វឺ', 'ការី', 'អាម៉ុក'],
  },
  {
    icon: GuestBakeryBrandIcon,
    enPattern: /\b(croissant|bread|baguette|toast|waffle|pancake|muffin|scone|donut|doughnut|bun|buns|bagel|danish|brioche|pastry|pastries|bakery|sandwich|panini|pie|pretzel|cookie|cookies|biscuit)\b/i,
    kmKeywords: ['នំប៉័ង', 'ក្រូសង់', 'វ៉ាហ្វល', 'នំ'],
  },
  {
    icon: GuestSnackBrandIcon,
    enPattern: /\b(fries|french\s*fries|wedges|nugget|nuggets|wings|spring\s*roll|egg\s*roll|dumpling|dumplings|gyoza|nachos|chips|popcorn|snack|snacks|appetizer|appetizers|starter|starters|finger\s*food|skewer|skewers|sausage|meatball)\b/i,
    kmKeywords: ['ដំឡូងបំពង', 'ប្រហិត', 'អាហារសម្រន់', 'ចៃយ៉', 'គាវ'],
  },
  {
    icon: GuestTeaBrandIcon,
    enPattern: /\b(tea|matcha|chai|oolong|earl\s*grey|jasmine|hibiscus|chamomile|boba|bubble\s*tea|milk\s*tea|hojicha)\b/i,
    kmKeywords: ['តែ', 'ម៉ាត់ឆា'],
  },
  {
    icon: GuestCoffeeBrandIcon,
    enPattern: /\b(coffee|espresso|latte|cappuccino|americano|mocha|macchiato|flat\s*white|cortado|ristretto|cold\s*brew|affogato|piccolo|lungo|brew|cafe|café)\b/i,
    kmKeywords: ['កាហ្វេ', 'ឡាតេ', 'អាមេរិកាណូ', 'កាពូឈីណូ', 'អេស្ព្រែសសូ', 'ម៉ូកា'],
  },
  {
    icon: GuestColdDrinkBrandIcon,
    enPattern: /\b(smoothie|frappe|frappé|shake|milkshake|juice|soda|lemonade|limeade|passion|sparkling|water|cola|coke|pepsi|sprite|fanta|chocolate|cocoa|milo|ovaltine|coconut|drink|drinks|beverage|beverages|mocktail|iced|ice\s*blended|blended|slush)\b/i,
    kmKeywords: ['ភេសជ្ជៈ', 'ទឹកផ្លែឈើ', 'ស្មូទី', 'ហ្វ្រាប៉េ', 'សូដា', 'ទឹកក្រឡុក', 'ទឹកដោះគោ', 'ទឹកសុទ្ធ', 'សូកូឡា', 'កាកាវ'],
  },
]

function matchIcon(text: string): FC<BrandIconProps> | null {
  if (!text.trim()) return null
  for (const rule of ICON_RULES) {
    if (rule.enPattern.test(text) || rule.kmKeywords.some((kw) => text.includes(kw))) {
      return rule.icon
    }
  }
  return null
}

/**
 * Selects a category-aware brand icon for a menu item without a photo.
 * Checks the item's own name first (most specific), then falls back to
 * the category name / category_id, and finally to GuestDishBrandIcon.
 */
export function getItemFallbackIcon(
  item?: ItemFallbackInput | null,
  categoryName?: string | null
): FC<BrandIconProps> {
  const itemText = `${item?.name_en ?? ''} ${item?.name_km ?? ''}`
  const itemMatch = matchIcon(itemText)
  if (itemMatch) return itemMatch

  const normalizedCategoryId = (item?.category_id ?? '').replace(/[_-]+/g, ' ')
  const categoryText = `${categoryName ?? ''} ${normalizedCategoryId}`
  const categoryMatch = matchIcon(categoryText)
  if (categoryMatch) return categoryMatch

  return GuestDishBrandIcon
}

export interface ItemFallbackIconProps {
  item?: ItemFallbackInput | null
  categoryName?: string | null
  className?: string
}

/** Renders the category-aware fallback brand icon for a menu item without a photo. */
export const ItemFallbackIcon: FC<ItemFallbackIconProps> = ({
  item,
  categoryName,
  className,
}) => {
  const Icon = getItemFallbackIcon(item, categoryName)
  return <Icon className={className} />
}
