<template>
  <label class="input flex flex-row items-center gap-2">
    <span
      v-if="loading"
      class="loading loading-spinner" />
    <PhMagnifyingGlass
      v-else
      class="size-6" />
    <input
      v-model.trim.lazy="query"
      class="w-full"
      :placeholder="placeholder"
      type="search" />
  </label>
</template>
<script setup lang="ts">
import { PhMagnifyingGlass } from "@phosphor-icons/vue";

const { loading, placeholder } = defineProps<{ placeholder: string; loading: boolean }>();

const query = defineModel<string>({ default: "" });
</script>
