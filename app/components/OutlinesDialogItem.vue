<template>
  <template v-if="query.length == 0">
    <li v-auto-animate>
      <button
        v-if="outline.children.length == 0"
        class="flex flex-row flex-wrap gap-2"
        @click="emit('open', outline)">
        <span>
          {{ outline.name }}
        </span>
        <span class="italic">
          {{ formatPosition!(outline.position) }}
        </span>
      </button>
      <details v-else>
        <summary>
          {{ outline.name }}
        </summary>
        <ul>
          <OutlinesDialogItem
            v-for="childOutline of outline.children"
            :outline="childOutline"
            :query="query"
            @open="(outline) => emit('open', outline)" />
        </ul>
      </details>
    </li>
  </template>
  <template v-else>
    <li
      v-if="matches"
      v-auto-animate>
      <button
        class="flex flex-row flex-wrap gap-2"
        @click="emit('open', outline)">
        <span>
          {{ outline.name }}
        </span>
        <span class="italic">
          {{ formatPosition!(outline.position) }}
        </span>
      </button>
    </li>
    <OutlinesDialogItem
      v-for="childOutline of outline.children"
      :outline="childOutline"
      :query="query"
      @open="(outline) => emit('open', outline)" />
  </template>
</template>
<script setup lang="ts">
import { FORMAT_POSITION } from "@/keys";
import { type Outline } from "@/schema";

const { outline, query } = defineProps<{ outline: Outline; query: string }>();

const emit = defineEmits<{ open: [outline: Outline] }>();

const formatPosition = inject(FORMAT_POSITION);

const matches = computed(() => {
  return outline.name.toLowerCase().includes(query.toLowerCase());
});
</script>
