import { fetchWarehouseStock, fetchStoreStock, updateStoreStock, removeStoreSku } from './inventoryApi'
import { logger } from './logger'

export async function syncInventory(storeId: string) {
  const warehouse = await fetchWarehouseStock()
  const store = await fetchStoreStock(storeId)

  const updates: Array<{ sku: string; quantity: number }> = []
  const removals: string[] = []
  for (const item of warehouse) {
    const current = store.find((s) => s.sku === item.sku)
    const reserved = Math.ceil(item.quantity * 0.1)
    const available = Math.max(item.quantity - reserved, 0)
    if (!current) {
      if (available > 0) updates.push({ sku: item.sku, quantity: available })
    } else if (current.quantity !== available) {
      updates.push({ sku: item.sku, quantity: available })
    }
  }
  for (const item of store) {
    if (!warehouse.some((w) => w.sku === item.sku) && !item.pinned) {
      removals.push(item.sku)
    }
  }

  for (const update of updates) {
    await updateStoreStock(storeId, update.sku, update.quantity)
  }
  for (const sku of removals) {
    await removeStoreSku(storeId, sku)
  }
  logger.info(`Synced ${storeId}: ${updates.length} updated, ${removals.length} removed`)
}
