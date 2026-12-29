<template>
  <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <template v-if="name === 'layers'">
      <path d="m12 3 9 5-9 5-9-5 9-5z" />
      <path d="m3 13 9 5 9-5" />
    </template>
    <template v-else-if="name === 'compass'">
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2z" />
    </template>
    <template v-else-if="name === 'sparkle'">
      <path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z" />
      <path d="M19 16.5c.2 1.4.9 2.1 2.3 2.3-1.4.2-2.1.9-2.3 2.3-.2-1.4-.9-2.1-2.3-2.3 1.4-.2 2.1-.9 2.3-2.3z" />
    </template>
    <template v-else-if="name === 'share'">
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="6" r="2.5" />
      <circle cx="18" cy="18" r="2.5" />
      <path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6" />
    </template>
    <template v-else-if="name === 'plus'">
      <path d="M12 5v14M5 12h14" />
    </template>
    <template v-else-if="name === 'arrow'">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </template>
    <template v-else-if="name === 'check'">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </template>
    <template v-else-if="name === 'tag'">
      <path d="M3 12V4h8l10 10-8 8L3 12z" />
      <circle cx="7.5" cy="8.5" r="1" />
    </template>
    <template v-else-if="name === 'link'">
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </template>
    <template v-else-if="name === 'phone'">
      <path d="M6.6 3h3l1.4 4-2 1.4a11 11 0 0 0 5.6 5.6l1.4-2 4 1.4v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.6 5.2 2 2 0 0 1 6.6 3z" />
    </template>
    <template v-else-if="name === 'mail'">
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7.5 8 6 8-6" />
    </template>
    <template v-else-if="name === 'globe'">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.6 2.6 4 5.6 4 9s-1.4 6.4-4 9c-2.6-2.6-4-5.6-4-9s1.4-6.4 4-9z" />
    </template>
    <template v-else-if="name === 'edit'">
      <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" />
      <path d="m13.5 6.5 4 4" />
    </template>
    <template v-else-if="name === 'heart'">
      <path d="M12 21 4 13C-3 6 6 0 12 7c6-7 15-1 8 6Z" />
    </template>
    <template v-else-if="name === 'people'">
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2 20a7 6 0 0 1 14 0M16 5a3 3 0 0 1 0 6m2 3q4 1 4 6" />
    </template>
    <template v-else-if="name === 'telegram'">
      <path fill="#229ed9" stroke="none" d="M22 4.1 18.8 20c-.2 1.1-.9 1.4-1.8.8l-5.3-3.9-2.6 2.5c-.3.3-.5.5-1 .5l.4-5.5L18.6 5.3c.4-.4-.1-.6-.6-.3L5.5 12.9 1 11.5c-1-.3-1-1 .2-1.5l19.3-7.5c.9-.3 1.7.2 1.5 1.6Z"/>
    </template>
    <template v-else-if="name === 'whatsapp'">
      <path fill="#178c52" stroke="none" d="M2 22l1.5-5A10 10 0 1 1 7 20.6Z"/>
      <path stroke="white" stroke-width="2.8" d="M8 7.5c-.8 3.5 4.8 9.2 8.5 8.5M8 7.5l1 2M16.5 16l-2-1"/>
    </template>
    <template v-else-if="name === 'max'">
      <path fill="#6652ec" stroke="none" d="M2 12a10 10 0 1 1 5 8.66Q2 24 2 20Z"/>
      <path fill="white" stroke="none" d="M6.5 12a5.5 5.5 0 1 1 2.4 4.55l-2.2.8Z"/>
    </template>
    <template v-else-if="name === 'leaf'">
      <path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15" />
      <path d="M5 19c3-5 6-8 10-10" />
    </template>
  </svg>
</template>

<script setup lang="ts">
defineProps<{ name: string }>()
</script>
