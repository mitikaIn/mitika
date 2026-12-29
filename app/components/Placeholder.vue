<template>
  <div class="flex flex-col items-center justify-center gap-2">
    <slot />
    <h1 class="text-center font-bold">
      {{ title }}
    </h1>
    <p
      v-show="description.length != 0"
      class="text-center">
      {{ description }}
    </p>
    <slot name="extra" />
  </div>
</template>
<script setup lang="ts">
const { description, title } = defineProps<{ description: string; title: string }>();
</script>
