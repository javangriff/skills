<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { fetchActivity, type ActivityEntry } from './activityApi'

const props = defineProps<{ accountId: string }>()
const emit = defineEmits<{ export: [ids: string[]] }>()

const startDate = ref<Date>()
const selectedIds = ref<Set<string>>(new Set())
const isExportOpen = ref(false)
const endDate = ref<Date>()

const { data: entries, refetch } = useQuery({
  queryKey: ['activity', () => props.accountId],
  queryFn: () => fetchActivity(props.accountId),
})

const hasSelection = computed(() => selectedIds.value.size > 0)
const dateRange = computed(() => ({ start: startDate.value, end: endDate.value }))
const visibleEntries = computed(() =>
  (entries.value ?? []).filter((entry: ActivityEntry) => {
    const at = new Date(entry.at)
    if (startDate.value && at < startDate.value) return false
    if (endDate.value && at > endDate.value) return false
    return true
  }),
)

watch(dateRange, () => {
  selectedIds.value = new Set()
})

function toggleRow(id: string) {
  const next = new Set(selectedIds.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  selectedIds.value = next
}

function openExport() {
  isExportOpen.value = true
}

function clearDates() {
  startDate.value = undefined
  endDate.value = undefined
}

function confirmExport() {
  emit('export', [...selectedIds.value])
  isExportOpen.value = false
}

function formatWhen(iso: string) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}
</script>

<template>
  <div>
    <DateRangePicker v-model:start="startDate" v-model:end="endDate" @clear="clearDates" />
    <button :disabled="!hasSelection" @click="openExport">Export</button>
    <button @click="refetch()">Refresh</button>
    <table>
      <tr v-for="entry in visibleEntries" :key="entry.id" @click="toggleRow(entry.id)">
        <td><input type="checkbox" :checked="selectedIds.has(entry.id)" /></td>
        <td>{{ formatWhen(entry.at) }}</td>
        <td>{{ entry.summary }}</td>
      </tr>
    </table>
    <ExportDialog v-model:open="isExportOpen" @confirm="confirmExport" />
  </div>
</template>
