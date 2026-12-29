<template>
  <fieldset class="contact-settings" :disabled="disabled">
    <legend class="field-label">Способы связи</legend>
    <p>Выберите один или несколько значков. После сохранения эти контакты появятся в публичном профиле и на отмеченных карточках.</p>
    <div class="methods">
      <button v-for="m in contactMethods" :key="m.key" type="button" :aria-pressed="flags[m.key]"
        @click="flags[m.key] = !flags[m.key]">
        <AppIcon :name="m.icon" /> {{ m.label }}
      </button>
    </div>
    <template v-for="m in contactMethods" :key="m.key">
      <div v-if="flags[m.key] || form[m.key]" class="entry">
        <label class="field">
          <span class="field-label">{{ m.label }} <small v-if="!flags[m.key]">Только вам</small></span>
          <input v-model.trim="form[m.key]" :type="flags[m.key] && m.type !== 'url' ? m.type : 'text'"
            :inputmode="m.type" :placeholder="m.hint"
            :readonly="!flags[m.key]" :required="flags[m.key]" :maxlength="limits[m.key]"
            :autocomplete="m.key === 'phone' ? 'tel' : m.key === 'email' ? 'email' : 'off'"
            autocapitalize="none" spellcheck="false" />
          <small v-if="flags[m.key] && m.key === 'max_url'">Вставьте ссылку на свой профиль из приложения MAX.</small>
          <small v-if="flags[m.key] && m.key === 'telegram'">Введите имя пользователя вместе с @.</small>
        </label>
        <button type="button" class="btn btn-link" :aria-label="'Удалить контакт ' + m.label"
          @click="clear(m.key)">Удалить</button>
      </div>
    </template>
    <p v-if="contactMethods.some(m => flags[m.key])">
      Нажмите выбранный значок ещё раз, чтобы скрыть контакт.
      <template v-if="flags.whatsapp">Номер WhatsApp виден в ссылке.</template>
    </p>
  </fieldset>
</template>

<script setup lang="ts">
import type { ProfileDetails, PublicFlags } from '~/composables/useUserProfile'
import type { ContactKey } from '~/utils/contacts'

defineProps<{ disabled: boolean }>()
const form = defineModel<ProfileDetails>({ required: true })
const flags = defineModel<PublicFlags>('flags', { required: true })
const limits = { phone: 18, telegram: 33, whatsapp: 24, max_url: 512, email: 120 }

function clear(key: ContactKey) {
  form.value[key] = ''
  flags.value[key] = false
}
</script>

<style scoped>
.contact-settings { min-width: 0; border: 0; margin: 0 0 24px; padding: 0; }
p, small { color: var(--text-2); font-size: 13px; line-height: 1.5; font-weight: 400; }
.methods { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0; }
.methods button {
  display: inline-flex; gap: 7px; align-items: center; padding: 10px 14px; border-radius: var(--pill);
  border: 1px solid var(--border); background: var(--surface); color: var(--deep);
  font-size: 13px; font-weight: 600;
}
.methods .icon { width: 21px; height: 21px; }
.methods [aria-pressed=true] { border-color: var(--deep); background: var(--accent-soft); }
.methods [aria-pressed=true]::after { content: '✓'; }
.entry { display: flex; align-items: flex-start; gap: 10px; }
.entry .field { flex: 1; min-width: 0; margin-bottom: 12px; }
.field-label small { margin-left: 6px; }
.entry button { margin-top: 30px; padding: 0; font-size: 13px; }
input[readonly] { opacity: .7; }
@media (max-width: 500px) {
  .methods { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .methods button { padding: 10px 7px; gap: 4px; font-size: 12px; justify-content: center; }
}
</style>
