<template>
  <span class="ailil" aria-label="Ai lil">
    <svg :width="size" :height="size" viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id="ailil-coral" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fbb593" />
          <stop offset="1" stop-color="#f48a72" />
        </linearGradient>
      </defs>
      <path
        d="M3.5 34.2 L14.5 5.8 L25.5 34.2 M7.6 25.2 H21.4"
        fill="none"
        stroke="url(#ailil-coral)"
        stroke-width="5.2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <rect x="32" y="15" width="5.2" height="22" rx="1.6" fill="url(#ailil-coral)" />
      <rect x="32" y="3" width="5.2" height="7" rx="1.6" fill="#ee5a45" />
    </svg>
    <svg :width="size" :height="size" viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#7cb392" />
      <rect x="9" y="8" width="4.4" height="24" rx="1.2" fill="#fffdf9" />
      <rect x="17.8" y="17" width="4.4" height="15" rx="1.2" fill="#fffdf9" />
      <rect x="17.8" y="8" width="4.4" height="5" rx="1.2" fill="#f2a65a" />
      <rect x="26.6" y="8" width="4.4" height="24" rx="1.2" fill="#fffdf9" />
    </svg>
  </span>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 34 })
</script>

<style scoped>
.ailil {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
svg { display: block; flex-shrink: 0; }
</style>
