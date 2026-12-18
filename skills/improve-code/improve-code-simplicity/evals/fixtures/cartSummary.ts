import { collectTagsV2, statusLabel, type CartItem, type CartStatus } from './cartTags'

export function describeCart(items: CartItem[], status: CartStatus) {
  return `${statusLabel(status)}: ${collectTagsV2(items).join(', ')}`
}
