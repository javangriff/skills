export interface Order {
  weightKg: number
  destination: 'metro' | 'regional' | 'remote'
  express: boolean
}

export interface Quote {
  costCents: number
  carrier: 'post' | 'freight'
}

export function quoteShipping(order: Order): Quote {
  return {
    costCents: getCost(order),
    carrier: order.weightKg > 20 ? 'freight' : 'post',
  }
}

function getCost(order: Order) {
  return calculateShippingCost(order)
}

function calculateShippingCost(order: Order) {
  const base = order.weightKg <= 1 ? 900 : order.weightKg <= 5 ? 1500 : 1500 + Math.ceil(order.weightKg - 5) * 250
  const zoneMultiplier = { metro: 1, regional: 1.4, remote: 2.1 }[order.destination]
  const withZone = Math.round(base * zoneMultiplier)
  return order.express ? withZone + 1200 : withZone
}
