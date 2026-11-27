<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal">
      <h2>Ограничение тарифа</h2>
      <p>{{ text }}</p>
      <div class="actions">
        <button type="button" class="btn-primary" @click="$emit('close')">
          Понятно
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ text: string }>()
defineEmits<{ close: [] }>()
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal {
  background: #fff;
  padding: 24px;
  border-radius: 14px;
  width: 100%;
  max-width: 400px;
  text-align: center;
}

.modal h2 {
  margin-bottom: 12px;
  font-size: 20px;
}

.modal p {
  color: #555;
  margin-bottom: 20px;
  line-height: 1.5;
}

.actions {
  display: flex;
  justify-content: center;
}

.btn-primary {
  background: #4f46e5;
  color: #fff;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
}
.btn-primary:hover { background: #4338ca; }
</style>