<template>
  <svg class="waves" viewBox="0 0 1440 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <radialGradient id="hw-sun" cx="1200" cy="150" r="560" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#fffaf2" stop-opacity=".4" />
        <stop offset=".5" stop-color="#fff3e3" stop-opacity=".08" />
        <stop offset="1" stop-color="#f6b98c" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="hw-mint" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#d5efdf" stop-opacity=".26" />
        <stop offset="1" stop-color="#d5efdf" stop-opacity="0" />
      </linearGradient>
      <linearGradient id="hw-peach" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f6b98c" stop-opacity=".22" />
        <stop offset="1" stop-color="#f6b98c" stop-opacity="0" />
      </linearGradient>
      <linearGradient id="hw-cream" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fffdf9" stop-opacity=".18" />
        <stop offset="1" stop-color="#fffdf9" stop-opacity="0" />
      </linearGradient>
    </defs>

    <rect width="1440" height="800" fill="url(#hw-sun)" />

    <g v-for="(w, i) in layers" :key="i" class="bob" :style="{ animationDuration: w.bob + 's', animationDelay: w.bobDelay + 's' }">
      <g
        class="flow"
        :style="{ '--shift': -w.len + 'px', animationDuration: w.speed + 's', animationDirection: w.reverse ? 'reverse' : 'normal' }"
      >
        <path :d="w.fill" :fill="`url(#${w.grad})`" />
        <path :d="w.line" fill="none" :stroke="w.stroke" :stroke-width="w.width" stroke-linecap="round" />
      </g>
    </g>
  </svg>
</template>

<script setup lang="ts">
const WIDTH = 1440

const build = (len: number, y: number, amp: number) => {
  const half = len / 2
  const end = WIDTH + len + half
  let d = `M0 ${y} Q${half / 2} ${y - amp * 2} ${half} ${y}`
  for (let x = len; x <= end; x += half) d += ` T${x} ${y}`
  return { line: d, fill: `${d} V900 H0Z` }
}

const specs = [
  { len: 3200, y: 520, amp: 90, grad: 'hw-cream', stroke: 'rgba(255,253,249,.12)', width: 0.8, speed: 62, bob: 14, bobDelay: 0, reverse: false },
  { len: 2600, y: 600, amp: -100, grad: 'hw-mint', stroke: 'rgba(213,239,223,.24)', width: 0.9, speed: 26, bob: 12, bobDelay: -4, reverse: true },
  { len: 3600, y: 680, amp: 110, grad: 'hw-peach', stroke: 'rgba(246,185,140,.24)', width: 1, speed: 44, bob: 16, bobDelay: -8, reverse: false },
  { len: 2200, y: 730, amp: -80, grad: 'hw-cream', stroke: 'rgba(255,253,249,.17)', width: 0.9, speed: 20, bob: 10, bobDelay: -2, reverse: true },
  { len: 3000, y: 775, amp: 70, grad: 'hw-mint', stroke: 'rgba(213,239,223,.27)', width: 1, speed: 54, bob: 13, bobDelay: -6, reverse: false }
]

const layers = specs.map(s => ({ ...s, ...build(s.len, s.y, s.amp) }))
</script>

<style scoped>
.waves {
  display: block;
  width: 100%;
  height: 100%;
}
.bob {
  animation: bob cubic-bezier(.45, 0, .55, 1) infinite alternate;
}
.flow {
  animation: flow linear infinite;
  will-change: transform;
}

@keyframes flow {
  from { transform: translateX(0); }
  to { transform: translateX(var(--shift)); }
}
@keyframes bob {
  from { transform: translateY(-14px); }
  to { transform: translateY(16px); }
}

@media (prefers-reduced-motion: reduce) {
  .bob, .flow { animation: none; }
}
</style>
