<template>
  <label class="input flex flex-row items-center gap-2">
    <span
      v-if="loading"
      class="loading loading-spinner" />
    <PhMagnifyingGlass
      v-else
      class="size-6" />
    <input
      v-model.trim="query"
      class="w-full"
      :placeholder="placeholder"
      type="search"
      @change="onChange"
      @input="onInput" />
  </label>
</template>
<script setup lang="ts">
import { PhMagnifyingGlass } from "@phosphor-icons/vue";

const { loading, placeholder } = defineProps<{ placeholder: string; loading: boolean }>();

let timeoutId = 0;

const model = defineModel<string>({ default: "" });

const query = ref("");

watch(model, () => {
  if (model.value == query.value) return;
  query.value = model.value;
});

function onTimeout() {
  timeoutId = 0;
  model.value = query.value;
}

function onChange() {
  if (timeoutId) clearTimeout(timeoutId);
  onTimeout();
}

function onInput() {
  const DELAY = 500;
  if (timeoutId) clearTimeout(timeoutId);
  timeoutId = setTimeout(onTimeout, DELAY);
}
</script>
