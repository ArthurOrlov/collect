<template>
  <span class="award" :class="{ locked }">
    <svg viewBox="0 0 42 42" aria-hidden="true">
      <path d="M17 15 Q20 3 23 3 Q25 4 26 15 C31 15 38 14 39 16 Q39 18 29 24 Q34 36 32 37 Q30 38 21 30 Q10 39 9 37 Q8 35 13 24 Q2 18 3 16 Q4 14 18 15Z"
        fill="none" stroke="currentColor" stroke-width="4.3" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
    {{ name }}
  </span>
</template>
<script setup lang="ts">
defineProps<{ name: string; locked?: boolean }>()
</script>
<style scoped>
.award {
  position: relative;
  display: inline-flex;
  align-items: center;
  background: #fff1c8;
  color: #72451c;
  box-shadow: inset 0 0 0 1px #f4d899, 0 3px 0 #f6e2b3;
  padding: 9px 16px 9px 22px;
  border-radius: var(--pill);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
}
svg {
  position: absolute;
  width: 30px;
  height: 30px;
  top: -12px;
  left: -9px;
  color: #ffcb16;
  transform: rotate(-18deg);
  filter: drop-shadow(0 1px 0 #da8c08);
}
.locked { background: var(--surface-muted); color: var(--text-2); box-shadow: none; }
.locked svg { color: #c5b9aa; filter: none; }
</style>
