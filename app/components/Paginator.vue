<template>
  <div
    v-show="pagesLength > 1"
    class="join flex-wrap self-center">
    <button
      v-for="page in pages"
      :class="{ 'btn-active btn-primary': page == current }"
      class="join-item btn"
      :disabled="page == '…'"
      @click="onClick(page)">
      {{ page == "…" ? page : page + 1 }}
    </button>
  </div>
</template>
<script setup lang="ts">
const { length, limit } = defineProps<{ length: number; limit: number }>();

const offset = defineModel<number>({ default: 0 });

const pagesLength = computed(() => Math.ceil(length / limit));

const current = computed(() => offset.value / limit);

const pages = computed<(number | "…")[]>(() => {
  const length = pagesLength.value;

  if (length <= 7) return Array.from({ length: length }, (_, i) => i);

  if (current.value <= 3) return [0, 1, 2, 3, 4, "…", length - 1];

  if (current.value >= length - 4)
    return [0, "…", length - 5, length - 4, length - 3, length - 2, length - 1];

  return [0, "…", current.value - 1, current.value, current.value + 1, "…", length - 1];
});

watch(
  () => length,
  () => {
    if (offset.value < length) return;
    offset.value = Math.max(0, pagesLength.value - 1) * limit;
  },
);

function onClick(page: number | "…") {
  if (page == "…") return;
  if (page == current.value) return;
  offset.value = page * limit;
}
</script>
