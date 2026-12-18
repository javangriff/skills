# Vue 3 `<script setup>` rules

Apply these on top of the general process in `SKILL.md` when the file is a Vue 3 single-file component. Where a rule here is more specific than the general one, this rule wins.

## Scope

The target is the `<script setup>` block. The template, props, emits, and runtime behaviour stay identical. The template is part of the component's interface for this skill: every name it uses keeps its name, so propose a clearer name for a template binding rather than renaming it.

If the component is still Options API (has `export default { data() {...} }`), this skill does not apply. Say so, and suggest migrating it to `<script setup>` first.

## Identifying concerns

Read the template as well as the script: the template shows which state and handlers belong to which feature. A single concern usually owns some mix of refs, computeds, watchers, lifecycle hooks, and handler functions. Examples: "date-range filtering", "row selection", "modal open/close state", "fetching the activity log".

## File order

1. Imports
2. `defineProps` / `defineEmits` / `defineModel`
3. Injected dependencies, stores, route, query clients (the component's external wiring)
4. **One block per logical concern**, each holding *all* of that concern's state, derived values, watchers, and handlers together
5. Anything genuinely cross-cutting that doesn't belong to a single concern

Within a concern block: state (`ref`, `reactive`) → derived (`computed`) → side effects (`watch`, lifecycle hooks) → handlers.

```ts
const startDate = ref<Date>()
const endDate = ref<Date>()
const dateRange = computed(() => ({ start: startDate.value, end: endDate.value }))
watch(dateRange, () => refetch())
function clearDates() {
  startDate.value = undefined
  endDate.value = undefined
}

const selectedIds = ref<Set<string>>(new Set())
const hasSelection = computed(() => selectedIds.value.size > 0)
function toggleRow(id: string) { /* ... */ }
```

## Pure core in a component

- **Computeds stay pure.** A `computed` derives a value and nothing else: no mutation, no fetching, no emits. Move a side effect found in one into a `watch` or a handler.
- **Pure helpers sit with their concern.** A function that takes plain values and returns a value, touching no ref, prop, or store, stays in `<script setup>` beside the concern that uses it. Moving it out (to a plain `<script>` block, or a `.ts` file beside the component) makes it testable without mounting, but it adds structure the user did not ask for: propose it, and do it only when the helper is shared or the user wants it tested.
- **Watchers and handlers are the edges.** Keep them thin: read the reactive state, call the pure logic, write the result.

## Extracting a composable

The unit of extraction is a composable. Follow where the repo already keeps composables; absent a convention:

- File: `useThing.ts`, co-located with the component (or in a shared `composables/` dir if reused across components)
- Exported function `useThing(...)` returns an object of the refs/computeds/functions the component needs
- Keep the return shape minimal: only expose what the template or other concerns actually use
- Preserve types; the composable is plain TypeScript, which is exactly why the Composition API infers well

```ts
// useDateRangeFilter.ts
export function useDateRangeFilter(onChange: () => void) {
  const startDate = ref<Date>()
  const endDate = ref<Date>()
  const dateRange = computed(() => ({ start: startDate.value, end: endDate.value }))
  watch(dateRange, onChange)
  function clearDates() {
    startDate.value = undefined
    endDate.value = undefined
  }
  return { startDate, endDate, dateRange, clearDates }
}
```

The component then reads as a summary of its concerns:

```ts
const { startDate, endDate, clearDates } = useDateRangeFilter(refetch)
const { selectedIds, hasSelection, toggleRow } = useRowSelection()
```

## Verification

On top of the general checks, re-read the template: every binding it uses must still be defined in `<script setup>`. Typecheck catches most misses, but not every template binding is type-checked in every setup.

## Guard rails

- **Preserve reactivity across a move.** Do not destructure a `reactive()` object or a composable's return in a way that drops reactivity.
- **Leave server state where it is.** A fetching concern built on a query library (`useQuery` and friends) stays one; do not reshuffle it into ad-hoc refs.
