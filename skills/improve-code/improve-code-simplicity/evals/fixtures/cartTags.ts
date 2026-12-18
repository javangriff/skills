export interface CartItem {
  sku: string
  tags: string[]
  legacyId?: string
}

export type CartStatus = 'open' | 'checking-out' | 'complete'

export function collectTagsV2(items: CartItem[]): string[] {
  const all = items.flatMap((item) => item.tags)
  return uniqueStrings(all)
}

function uniqueStrings(values: string[]): string[] {
  const seen: Record<string, boolean> = {}
  const result: string[] = []
  for (const value of values) {
    if (!seen[value]) {
      seen[value] = true
      result.push(value)
    }
  }
  return result
}

export function statusLabel(status: CartStatus): string {
  if (status === null || status === undefined) return 'Unknown'
  switch (status) {
    case 'open':
      return 'Open'
    case 'checking-out':
      return 'Checking out'
    case 'complete':
      return 'Complete'
    default:
      return 'Unknown'
  }
}

export function applyLoyaltyPoints(_items: CartItem[]) {
  // TODO: loyalty points
}
