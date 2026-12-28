<template>
  <fieldset class="field-wrap" :disabled="disabled">
    <legend class="field-label">Обложка публичного профиля</legend>
    <ProfileBanner compact :cover="selected" :avatar="avatar" :preview="preview" :name="name">
      <p v-if="username">@{{ username.toLowerCase() }}</p>
    </ProfileBanner>
    <div class="options">
      <label v-for="cover in covers" :key="cover.url">
        <input v-model="selected" type="radio" name="profile-cover" :value="cover.url" />
        <img :src="cover.src" alt="" />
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
  name: string
  username: string | null
  avatar: string
  preview: string
  disabled: boolean
  original: string | null
}>()
const model = defineModel<string | null>({ required: true })
const { covers, preset } = useProfileCovers()
const selected = computed({
  get: () => preset(model.value)?.url ?? model.value,
  set: (value: string | null) => { model.value = value }
})
</script>

<style scoped>
fieldset { padding: 0; border: 0; min-width: 0; }
legend { padding: 0; margin-bottom: 10px; }
.options { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 16px 0 8px; }
label { position: relative; cursor: pointer; font-size: 13px; font-weight: 600; }
img { width: 100%; aspect-ratio: 3; border-radius: 12px; border: 2px solid transparent; }
span { position: absolute; top: 10px; left: 12px; }
input { position: absolute; right: 9px; bottom: 9px; width: 20px; height: 20px; accent-color: var(--deep); cursor: pointer; }
input:checked + img { border-color: var(--deep); }
input:focus-visible + img { outline: 2px solid var(--deep); outline-offset: 2px; }
@media (max-width: 600px) {
  .options { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  img { aspect-ratio: 2.4; }
  span { font-size: 12px; top: 7px; left: 8px; }
}
</style>
