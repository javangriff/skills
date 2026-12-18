import { fetchOrderStatus, type OrderStatus } from './api'

let timer: ReturnType<typeof setInterval> | undefined
const cache = new Map<string, { status: OrderStatus; fetchedAt: number }>()
let listeners: Array<(label: string) => void> = []
const CACHE_TTL_MS = 30_000
const POLL_INTERVAL_MS = 5_000

function isFresh(fetchedAt: number) {
  return Date.now() - fetchedAt < CACHE_TTL_MS
}

function formatStatus(status: OrderStatus) {
  switch (status.state) {
    case 'pending':
      return 'Waiting for confirmation'
    case 'provisioning':
      return `Provisioning (${status.progress}%)`
    case 'live':
      return 'Live'
    case 'failed':
      return `Failed: ${status.reason}`
  }
}

export function subscribe(listener: (label: string) => void) {
  listeners.push(listener)
  return () => {
    listeners = listeners.filter((l) => l !== listener)
  }
}

export function startPolling(orderId: string) {
  stopPolling()
  void poll(orderId)
  timer = setInterval(() => void poll(orderId), POLL_INTERVAL_MS)
}

function readCache(orderId: string) {
  const entry = cache.get(orderId)
  if (entry && isFresh(entry.fetchedAt)) return entry.status
  return undefined
}

export function stopPolling() {
  if (timer) clearInterval(timer)
  timer = undefined
}

function notify(status: OrderStatus) {
  const label = formatStatus(status)
  listeners.forEach((l) => l(label))
}

function writeCache(orderId: string, status: OrderStatus) {
  cache.set(orderId, { status, fetchedAt: Date.now() })
}

async function poll(orderId: string) {
  const cached = readCache(orderId)
  if (cached) {
    notify(cached)
    return
  }
  const status = await fetchOrderStatus(orderId)
  writeCache(orderId, status)
  notify(status)
  if (status.state === 'live' || status.state === 'failed') stopPolling()
}
