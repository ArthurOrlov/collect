<template>
  <fieldset class="field-wrap" :disabled="disabled">
    <legend class="field-label">Обложка публичного профиля</legend>
    <ProfileBanner compact :rank="rank" :cover="selected" :avatar="avatar" :preview="preview" :name="name">
      <p v-if="username">@{{ username.toLowerCase() }}</p>
    </ProfileBanner>
    <div class="groups" role="group" aria-label="Стиль обложки">
      <button type="button" :aria-pressed="!abstract" @click="abstract = false">Волны</button>
      <button type="button" :aria-pressed="abstract" @click="abstract = true">Абстракция</button>
    </div>
    <div class="options">
      <label v-for="cover in visible" :key="cover.url">
        <input v-model="selected" type="radio" name="profile-cover" :value="cover.url" />
        <img :src="cover.thumb" alt="" />
        <span>{{ cover.name }}</span>
      </label>
    </div>
    <button v-if="original && !preset(original) && selected !== original" class="btn btn-link" type="button" @click="selected = original">
      Вернуть прежнюю обложку
    </button>
  </fieldset>
</template>

<script setup lang="ts">
defineProps<{
  rank?: string
  name: string
  username: string | null
  avatar: string
  preview: string
  disabled: boolean
  original: string | null
}>()
const model = defineModel<string | null>({ required: true })
const { covers, preset } = useProfileCovers()
const abstract = ref(preset(model.value)?.abstract ?? false)
const visible = computed(() => covers.filter(cover => cover.abstract === abstract.value))
const selected = computed({
  get: () => preset(model.value)?.url ?? model.value,
  set: (value: string | null) => { model.value = value }
})
</script>

<style scoped>
fieldset { padding: 0; border: 0; min-width: 0; }
legend { padding: 0; margin-bottom: 10px; }
.groups { display: inline-flex; gap: 4px; background: var(--surface-muted); border-radius: var(--pill); padding: 4px; margin-top: 16px; }
.groups button { padding: 8px 18px; border: 0; border-radius: var(--pill); background: transparent; font-size: 13px; font-weight: 600; }
.groups [aria-pressed=true] { color: white; background: var(--deep); }
.options { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 16px 0 8px; }
label { position: relative; cursor: pointer; font-size: 13px; font-weight: 600; }
img { width: 100%; aspect-ratio: 3; border-radius: 12px; border: 2px solid transparent; }
span { position: absolute; top: 9px; left: 9px; padding: 3px 7px; background: #fffdf9eb; border-radius: 8px; }
input { position: absolute; right: 9px; bottom: 9px; width: 20px; height: 20px; accent-color: var(--deep); cursor: pointer; }
input:checked + img { border-color: var(--deep); }
input:focus-visible + img { outline: 2px solid var(--deep); outline-offset: 2px; }
@media (max-width: 600px) {
  .options { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  img { aspect-ratio: 2.4; }
  span { font-size: 12px; top: 7px; left: 8px; }
}
</style>
