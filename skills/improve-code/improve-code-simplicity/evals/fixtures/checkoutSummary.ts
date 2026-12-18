import { formatPrice, type Currency } from './formatPrice'

export function summaryLine(totalCents: number, currency: Currency) {
  return `Total: ${formatPrice(totalCents, currency)}`
}

export function receiptLine(label: string, cents: number, currency: Currency) {
  return `${label}  ${formatPrice(cents, currency)}`
}
