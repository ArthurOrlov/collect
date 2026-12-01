<template>
  <div class="modal-overlay overlay-top" @click.self="$emit('cancel')" @keydown.esc="$emit('cancel')">
    <div class="modal modal-sm" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
      <h2 id="confirm-title" class="modal-title">Удалить предмет?</h2>
      <p class="modal-text">Это действие нельзя отменить.</p>

      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" @click="$emit('cancel')">Отмена</button>
        <button type="button" class="btn btn-danger" @click="$emit('confirm')">Удалить</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineEmits<{
  confirm: []
  cancel: []
}>()
</script>

<style scoped>
.overlay-top { z-index: 200; }
</style>
