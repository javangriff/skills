export type Currency = 'AUD' | 'USD' | 'EUR'

interface FormatPriceOptions {
  showCode?: boolean
}

export function formatPrice(cents: number, currency: Currency, options: FormatPriceOptions = {}): string {
  let symbol: string
  switch (currency) {
    case 'AUD':
      symbol = 'A$'
      break
    case 'USD':
      symbol = 'US$'
      break
    case 'EUR':
      symbol = '€'
      break
  }
  const parts: string[] = []
  parts.push(symbol)
  parts.push((cents / 100).toFixed(2))
  if (options.showCode) parts.push(` ${currency}`)
  return parts.join('')
}
