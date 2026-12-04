<template>
  <svg class="waves" viewBox="0 0 1440 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <radialGradient id="hw-sun" cx="1200" cy="150" r="560" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#fbd9a8" stop-opacity=".42" />
        <stop offset=".5" stop-color="#f6b98c" stop-opacity=".1" />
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
  { len: 2400, y: 560, amp: 54, grad: 'hw-mint', stroke: 'rgba(213,239,223,.6)', width: 1.1, speed: 70, bob: 14, bobDelay: 0, reverse: false },
  { len: 1900, y: 630, amp: -46, grad: 'hw-peach', stroke: 'rgba(246,185,140,.75)', width: 1.2, speed: 58, bob: 16, bobDelay: -5, reverse: true },
  { len: 2800, y: 690, amp: 40, grad: 'hw-cream', stroke: 'rgba(255,253,249,.4)', width: 1, speed: 84, bob: 18, bobDelay: -9, reverse: false }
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
  animation: bob ease-in-out infinite alternate;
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
  from { transform: translateY(-20px); }
  to { transform: translateY(22px); }
}

@media (prefers-reduced-motion: reduce) {
  .bob, .flow { animation: none; }
}
</style>
