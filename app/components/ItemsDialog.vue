<template>
  <Dialog ref="dialog">
    <div class="flex flex-col gap-4">
      <div class="flex flex-row gap-2">
        <button
          class="btn btn-ghost"
          @click="navigateTo(`/${book.id}/edit`)">
          <PhPencilSimple class="size-6" />
        </button>
        <TitleBar
          class="grow"
          :title="t('title')" />
        <button
          class="btn btn-ghost"
          @click="dialog?.hide()">
          <PhX class="size-6" />
        </button>
      </div>
      <ol class="list grow">
        <ItemsDialogItem
          v-for="item in items"
          :item="item"
          :open="openItemIds.has(item.id)"
          @open="onOpen(item)"
          @close="emit('close', item)" />
      </ol>
    </div>
  </Dialog>
</template>
<script setup lang="ts">
import { PhX, PhPencilSimple } from "@phosphor-icons/vue";

import { type Item, type Book } from "@/schema";

const { book, items, openItemIds } = defineProps<{
  book: Book;
  items: Item[];
  openItemIds: Set<string>;
}>();

const emit = defineEmits<{ close: [item: Item]; open: [item: Item] }>();

const t = useTranslate("components.ItemsDialog");

const dialog = useTemplateRef("dialog");

defineExpose({ toggle });

function onOpen(item: Item) {
  dialog.value?.hide();
  emit("open", item);
}

function toggle() {
  dialog.value?.toggle();
}
</script>
