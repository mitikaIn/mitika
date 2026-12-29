<template>
  <li>
    <button class="flex w-full flex-row flex-wrap gap-2">
      <span>
        <span
          v-for="(split, i) of result.splits"
          :class="{ 'font-bold': i % 2 == 1 }">
          {{ split }}
        </span>
      </span>
      <span class="italic">
        {{ label }}
      </span>
    </button>
  </li>
</template>
<script setup lang="ts">
import { type SearchLineResult } from "./muPdf";

const { label, result } = defineProps<{ label: string; result: SearchLineResult }>();
</script>
