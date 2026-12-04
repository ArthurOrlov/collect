<template>
  <svg class="art" viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <template v-if="kind === 'vinyl'">
      <rect width="320" height="240" fill="#e3f1e7" />
      <rect x="152" y="46" width="132" height="132" rx="8" fill="#f4eddc" />
      <circle cx="218" cy="112" r="32" fill="#a9d0b6" />
      <path d="M196 124c8-14 20-18 44-8" fill="none" stroke="#f4eddc" stroke-width="5" stroke-linecap="round" />
      <circle cx="124" cy="124" r="82" fill="#2f5f46" />
      <circle cx="124" cy="124" r="66" fill="none" stroke="#4f8a6b" stroke-width="2" />
      <circle cx="124" cy="124" r="52" fill="none" stroke="#4f8a6b" stroke-width="2" />
      <circle cx="124" cy="124" r="38" fill="none" stroke="#4f8a6b" stroke-width="2" />
      <circle cx="124" cy="124" r="26" fill="#e6c9ad" />
      <circle cx="124" cy="124" r="4" fill="#e3f1e7" />
    </template>

    <template v-else-if="kind === 'stamps'">
      <rect width="320" height="240" fill="#f1ebdb" />
      <g transform="rotate(-6 90 120)">
        <rect x="46" y="44" width="92" height="116" fill="#fff" />
        <rect x="46" y="44" width="92" height="116" fill="none" stroke="#f1ebdb" stroke-width="5" stroke-dasharray="4 6" />
        <rect x="58" y="56" width="68" height="92" fill="#d5ebdb" />
        <circle cx="92" cy="86" r="12" fill="#f4eddc" />
        <path d="M58 148l22-30 16 18 12-12 18 24z" fill="#7cb392" />
      </g>
      <g transform="rotate(4 180 130)">
        <rect x="140" y="62" width="92" height="116" fill="#fff" />
        <rect x="140" y="62" width="92" height="116" fill="none" stroke="#f1ebdb" stroke-width="5" stroke-dasharray="4 6" />
        <rect x="152" y="74" width="68" height="92" fill="#e6c9ad" />
        <path d="M186 90l8 18 20 2-15 13 5 20-18-10-18 10 5-20-15-13 20-2z" fill="#f4eddc" />
      </g>
      <g transform="rotate(-3 262 100)">
        <rect x="230" y="40" width="68" height="86" fill="#fff" />
        <rect x="230" y="40" width="68" height="86" fill="none" stroke="#f1ebdb" stroke-width="5" stroke-dasharray="4 6" />
        <rect x="240" y="50" width="48" height="66" fill="#a9d0b6" />
        <circle cx="264" cy="76" r="9" fill="#f4eddc" />
      </g>
    </template>

    <template v-else-if="kind === 'cups'">
      <rect width="320" height="240" fill="#eaf5ee" />
      <ellipse cx="108" cy="190" rx="68" ry="10" fill="#c3e1cd" />
      <path d="M142 128c20-2 22 32 0 32" fill="none" stroke="#fbf8ee" stroke-width="9" stroke-linecap="round" />
      <path d="M62 116h86c0 44-18 70-43 70s-43-26-43-70z" fill="#fbf8ee" />
      <path d="M64 136h82" stroke="#a9d0b6" stroke-width="5" />
      <path d="M68 152h74" stroke="#d5ebdb" stroke-width="3" />
      <ellipse cx="226" cy="196" rx="52" ry="8" fill="#c3e1cd" />
      <path d="M262 150c16-2 17 26 0 26" fill="none" stroke="#e6c9ad" stroke-width="8" stroke-linecap="round" />
      <path d="M192 140h68c0 36-14 56-34 56s-34-20-34-56z" fill="#e6c9ad" />
      <path d="M195 160h62" stroke="#f4eddc" stroke-width="4" />
      <path d="M108 92c-6-8 6-12 0-20M126 94c-6-8 6-12 0-20" fill="none" stroke="#b9dcc5" stroke-width="3" stroke-linecap="round" />
    </template>

    <template v-else>
      <rect width="320" height="240" fill="#f1ebdb" />
      <rect x="44" y="160" width="76" height="40" rx="5" fill="#a9d0b6" />
      <rect x="124" y="160" width="76" height="40" rx="5" fill="#e6c9ad" />
      <rect x="204" y="160" width="76" height="40" rx="5" fill="#d5ebdb" />
      <rect x="84" y="120" width="76" height="40" rx="5" fill="#d5ebdb" />
      <rect x="164" y="120" width="76" height="40" rx="5" fill="#a9d0b6" />
      <rect x="124" y="80" width="76" height="40" rx="5" fill="#e6c9ad" />
      <rect x="56" y="152" width="16" height="8" rx="3" fill="#a9d0b6" />
      <rect x="92" y="152" width="16" height="8" rx="3" fill="#a9d0b6" />
      <rect x="136" y="152" width="16" height="8" rx="3" fill="#e6c9ad" />
      <rect x="172" y="152" width="16" height="8" rx="3" fill="#e6c9ad" />
      <rect x="216" y="152" width="16" height="8" rx="3" fill="#d5ebdb" />
      <rect x="252" y="152" width="16" height="8" rx="3" fill="#d5ebdb" />
      <rect x="96" y="112" width="16" height="8" rx="3" fill="#d5ebdb" />
      <rect x="132" y="112" width="16" height="8" rx="3" fill="#d5ebdb" />
      <rect x="176" y="112" width="16" height="8" rx="3" fill="#a9d0b6" />
      <rect x="212" y="112" width="16" height="8" rx="3" fill="#a9d0b6" />
      <rect x="136" y="72" width="16" height="8" rx="3" fill="#e6c9ad" />
      <rect x="172" y="72" width="16" height="8" rx="3" fill="#e6c9ad" />
    </template>
  </svg>
</template>

<script setup lang="ts">
defineProps<{ kind: 'vinyl' | 'stamps' | 'cups' | 'bricks' }>()
</script>

<style scoped>
.art {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
