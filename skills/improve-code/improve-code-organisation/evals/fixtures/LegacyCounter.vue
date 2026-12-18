<script lang="ts">
export default {
  props: {
    step: { type: Number, default: 1 },
  },
  data() {
    return { count: 0, history: [] as number[] }
  },
  computed: {
    canUndo(): boolean {
      return this.history.length > 0
    },
  },
  methods: {
    increment() {
      this.history.push(this.count)
      this.count += this.step
    },
    undo() {
      const previous = this.history.pop()
      if (previous !== undefined) this.count = previous
    },
  },
}
</script>

<template>
  <div>
    <span>{{ count }}</span>
    <button @click="increment">+{{ step }}</button>
    <button :disabled="!canUndo" @click="undo">Undo</button>
  </div>
</template>
