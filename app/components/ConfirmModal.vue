<template>
  <div class="modal-overlay overlay-top" @click.self="$emit('cancel')" @keydown.esc="$emit('cancel')">
    <div class="modal modal-sm" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
      <h2 id="confirm-title" class="modal-title">{{ title }}</h2>
      <p class="modal-text">{{ text }}</p>

      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" :disabled="busy" @click="$emit('cancel')">Отмена</button>
        <button type="button" class="btn btn-danger" :disabled="busy" @click="$emit('confirm')">Удалить</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ title?: string; text?: string; busy?: boolean }>(), {
  title: 'Удалить предмет?',
  text: 'Это действие нельзя отменить.',
  busy: false
})

defineEmits<{
  confirm: []
  cancel: []
}>()
</script>

<style scoped>
.overlay-top { z-index: 200; }
</style>
