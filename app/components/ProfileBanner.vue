<template>
  <div class="banner" :class="{
    photo: !theme, compact,
    illustrated: theme && theme.category !== 'Волны',
    scenic: theme?.category === 'Космос' || theme?.category === 'Природа'
  }">
    <img class="backdrop" :src="theme?.src || cover || undefined" alt="" />
    <div class="identity">
      <span class="portrait" aria-hidden="true">
        <ProfileAvatar :file="avatar" :preview="preview" :initial="name.charAt(0).toUpperCase()" />
      </span>
      <div class="caption">
        <div class="name-row">
          <component :is="heading ? 'h1' : 'p'" class="name">{{ name }}</component>
          <span v-if="rank" class="rank">{{ rank }}</span>
        </div>
        <slot />
      </div>
    </div>
    <div v-if="$slots.actions" class="actions"><slot name="actions" /></div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  cover?: string | null
  avatar: string
  name: string
  rank?: string
  preview?: string
  compact?: boolean
  heading?: boolean
}>()
const { preset } = useProfileCovers()
const theme = computed(() => preset(props.cover))
</script>

<style scoped>
.banner {
  isolation: isolate;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  gap: 24px;
  min-height: clamp(210px, 22vw, 290px);
  padding: clamp(24px, 3.5vw, 48px);
  border-radius: var(--radius-xl);
  overflow: hidden;
  color: #302f2b;
  background: var(--accent-soft);
}
.backdrop, .banner::after {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
}
.banner::after {
  content: '';
  background: linear-gradient(105deg, #fffdf940 0%, #fffdf930 46%, transparent 70%);
}
.illustrated::after {
  background: linear-gradient(95deg, #fffdf950 0%, #fffdf9dc 45%, transparent 70%);
}
.photo .backdrop, .scenic .backdrop { object-fit: cover; }
.scenic { background: #f7f2eb; }
.scenic .backdrop {
  left: auto;
  width: auto;
  max-width: 100%;
  object-position: 79% center;
  mask-image: linear-gradient(to right, transparent, black 28%);
}
.photo::after { background: linear-gradient(100deg, #fffdf9fa, #fffdf9e6 52%, transparent 88%); }
.identity { display: flex; align-items: center; gap: 22px; width: 58%; }
.portrait {
  display: grid;
  place-items: center;
  flex: none;
  width: clamp(88px, 9vw, 118px);
  aspect-ratio: 1;
  background: var(--surface);
  color: var(--deep);
  font: 600 36px var(--font-display);
  border: 5px solid var(--surface);
  border-radius: 50%;
  box-shadow: var(--shadow-sm), 0 6px 24px #302f2b1a;
}
.caption { min-width: 0; overflow-wrap: anywhere; font-size: 15px; line-height: 1.5; }
.name-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; margin-bottom: 6px; }
.rank { display: inline-flex; align-items: center; background: #fffdf9f5; color: var(--deep); font-weight: 600; font-size: 12px; border-radius: var(--pill); padding: 6px 12px; box-shadow: var(--shadow-sm); line-height: 1.35; }
.rank::before { content: ''; background: var(--accent); width: 7px; height: 7px; border-radius: 50%; flex: none; margin-right: 7px; }
.name { margin: 0; font: 600 clamp(25px, 3vw, 38px)/1.16 var(--font-display); letter-spacing: -.025em; }
.actions { display: flex; flex-wrap: wrap; align-self: flex-end; justify-content: flex-end; gap: 10px; }
.actions :deep(.btn-primary) { background: var(--deep); color: white; }
.actions :deep(.btn-secondary) { background: var(--surface); }
.actions :deep(.btn) { box-shadow: 0 3px 14px #221f1a24; }
.actions :deep(.form-error) { background: var(--surface); padding: 8px; border-radius: 10px; }
.compact { min-height: 176px; padding: 26px; border-radius: var(--radius-lg); }
.compact .portrait { width: 78px; font-size: 28px; }
.compact .name { font-size: 24px; }
@media (max-width: 760px) {
  .banner { padding: 20px; min-height: 206px; gap: 42px; }
  .identity { width: 100%; gap: 14px; }
  .portrait, .compact .portrait { width: 68px; border-width: 3px; font-size: 26px; }
  .caption { font-size: 13px; }
  .rank { font-size: 11px; padding: 4px 8px; }
  .name, .compact .name { font-size: 21px; }
  .banner::after { background: linear-gradient(to bottom, #fffdf9c9, #fffdf9a8 50%, transparent 84%); }
  .illustrated::after, .photo::after { background: linear-gradient(to bottom, #fffdf9f5, #fffdf9da 55%, #fffdf920); }
  .actions { width: 100%; gap: 8px; }
  .actions :deep(.btn) { flex: 1; padding-inline: 10px; font-size: 12px; }
  .banner:not(:has(.actions)) { padding-bottom: 66px; min-height: 164px; }
}
@media (max-width: 380px) {
  .actions :deep(.btn) { padding-inline: 6px; font-size: 11px; }
}
</style>
