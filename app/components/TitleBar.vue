<template>
  <div class="flex flex-col justify-center text-center">
    <h1 class="font-bold wrap-anywhere">
      {{ title }}
    </h1>
    <span
      v-if="subtitle"
      class="grow wrap-anywhere italic">
      {{ subtitle }}
    </span>
  </div>
</template>
<script setup lang="ts">
const { subtitle, title } = defineProps<{ subtitle?: string; title: string }>();
</script>
