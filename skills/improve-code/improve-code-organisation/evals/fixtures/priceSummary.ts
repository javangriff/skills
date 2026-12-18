export interface LineItem {
  unitPrice: number
  quantity: number
}

export function getOrderTotal(items: LineItem[], taxRate: number): number {
  return roundToCents(applyTax(sumLineTotals(items), taxRate))
}

function sumLineTotals(items: LineItem[]) {
  return addAll(mapToLineTotals(items))
}

function mapToLineTotals(items: LineItem[]) {
  return items.map(getLineTotal)
}

function getLineTotal(item: LineItem) {
  return multiply(item.unitPrice, item.quantity)
}

function multiply(a: number, b: number) {
  return a * b
}

function addAll(values: number[]) {
  return values.reduce(add, 0)
}

function add(a: number, b: number) {
  return a + b
}

function applyTax(amount: number, rate: number) {
  return calculateTaxedAmount(amount, rate)
}

function calculateTaxedAmount(amount: number, rate: number) {
  return amount * (1 + rate)
}

function roundToCents(amount: number) {
  return Math.round(amount * 100) / 100
}
