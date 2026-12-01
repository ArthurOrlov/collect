<template>
  <div class="modal-overlay" @click.self="$emit('close')" @keydown.esc="$emit('close')">
    <div class="modal modal-sm" role="dialog" aria-modal="true" aria-labelledby="limit-title">
      <h2 id="limit-title" class="modal-title">Достигнут лимит</h2>
      <p class="modal-text">{{ text }}</p>
      <div class="modal-actions">
        <button type="button" class="btn btn-primary" @click="$emit('close')">Понятно</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ text: string }>()
defineEmits<{ close: [] }>()
</script>
