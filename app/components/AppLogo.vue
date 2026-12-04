<template>
  <span class="lockup" :class="{ light }">
    <svg :width="size" :height="size" viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="10" :fill="light ? '#fffdf9' : '#7cb392'" />
      <rect x="9" y="8" width="4.4" height="24" rx="1.2" :fill="light ? '#285240' : '#fffdf9'" />
      <rect x="17.8" y="17" width="4.4" height="15" rx="1.2" :fill="light ? '#285240' : '#fffdf9'" />
      <rect x="17.8" y="8" width="4.4" height="5" rx="1.2" fill="#f2a65a" />
      <rect x="26.6" y="8" width="4.4" height="24" rx="1.2" :fill="light ? '#285240' : '#fffdf9'" />
    </svg>
    <span v-if="withText" class="word">
      <span class="lil">lil</span> collect
    </span>
  </span>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ size?: number; withText?: boolean; light?: boolean }>(), {
  size: 34,
  withText: true,
  light: false
})
</script>

<style scoped>
.lockup {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}
.word {
  font-family: var(--font-display);
  font-size: 19px;
  letter-spacing: 0.03em;
  line-height: 1;
  font-weight: 600;
  white-space: nowrap;
  color: var(--text);
}
.lil { color: var(--accent-ink); }
.light .word { color: #fff; }
.light .lil { color: var(--mint); }
</style>
