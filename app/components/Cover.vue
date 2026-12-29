<template>
  <div class="relative flex items-center justify-center overflow-hidden">
    <template v-if="coverUrl">
      <img
        alt=""
        class="rounded-box absolute z-0 h-full w-full blur"
        :src="coverUrl" />
      <img
        alt=""
        class="z-1 h-full w-full object-scale-down"
        :src="coverUrl" />
    </template>
    <Gradient
      v-else
      class="h-full w-full"
      :text="book.name" />
  </div>
</template>
<script setup lang="ts">
import { useDatabase } from "@/database";
import { type Book, AssetType } from "@/schema";

const database = useDatabase();

const { book } = defineProps<{ book: Book }>();

const coverUrl = ref<string | null>();

onMounted(async () => {
  const cover = await database.getBookAsset(book.id, AssetType.Cover);
  if (cover) coverUrl.value = URL.createObjectURL(cover);
});

onUnmounted(() => {
  if (coverUrl.value) URL.revokeObjectURL(coverUrl.value);
});
</script>
