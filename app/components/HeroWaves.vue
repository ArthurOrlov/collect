<template>
  <svg class="waves" viewBox="0 0 1440 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id="hw-a" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2a5444" />
        <stop offset="1" stop-color="#1f4538" />
      </linearGradient>
      <linearGradient id="hw-b" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#356250" />
        <stop offset="1" stop-color="#27513f" />
      </linearGradient>
    </defs>

    <g transform="translate(0 40)">
      <path class="layer layer-a" d="M0 720C260 680 440 780 740 700S1220 480 1440 400V880H0Z" fill="url(#hw-a)" />
      <path class="layer layer-b" d="M0 770C300 735 520 810 820 770S1240 610 1440 550V880H0Z" fill="url(#hw-b)" />

      <g class="lines" fill="none" stroke-linecap="round" stroke-width="1.2">
        <path d="M0 620C260 580 440 680 740 600S1220 360 1440 280" stroke="#a9dfc1" stroke-opacity=".45" />
        <path d="M0 650C260 610 440 710 740 630S1220 410 1440 330" stroke="#f0a24b" stroke-opacity=".95" />
        <path d="M0 680C260 640 440 740 740 660S1220 460 1440 380" stroke="#a9dfc1" stroke-opacity=".22" />
        <path d="M0 710C260 670 440 770 740 690S1220 510 1440 430" stroke="#a9dfc1" stroke-opacity=".1" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.waves {
  display: block;
  width: 100%;
  height: 100%;
}
.layer-a { animation: drift 14s ease-in-out infinite alternate; }
.layer-b { animation: drift 10s ease-in-out infinite alternate-reverse; }
.lines { animation: drift 18s ease-in-out infinite alternate; }

@keyframes drift {
  from { transform: translateY(0); }
  to { transform: translateY(-14px); }
}

@media (prefers-reduced-motion: reduce) {
  .layer-a, .layer-b, .lines { animation: none; }
}
</style>
