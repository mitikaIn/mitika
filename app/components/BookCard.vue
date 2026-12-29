<template>
  <li
    class="bg-base-200 has-[>button:hover]:bg-base-300 rounded-box relative row-span-3 grid w-full grid-cols-[minmax(0,1fr)_auto] grid-rows-subgrid gap-2 pb-2 shadow-md transition-colors">
    <Cover
      :book="book"
      class="rounded-box rounded-box-b-none col-span-2 h-32" />
    <!-- Starting from z-2 as Cover takes up till z-1. -->
    <button
      class="z-2 cursor-pointer self-start ps-2 text-start font-bold after:absolute after:inset-0"
      @click="emit('open')">
      <span class="line-clamp-2 wrap-break-word">
        {{ book.name }}
      </span>
    </button>
    <div class="relative z-3 row-span-2 self-start pe-2 focus-within:z-4">
      <Dropdown
        buttonClasses="btn-ghost"
        dropdownClasses="dropdown-end">
        <template #button>
          <PhDotsThreeVertical class="size-6" />
        </template>
        <template #content>
          <ol class="menu bg-base-300 rounded-box w-64 shadow-md">
            <li>
              <button @click="emit('edit')">
                {{ t("actions.edit") }}
              </button>
            </li>
            <li>
              <button @click="emit('remove')">
                {{ t("actions.remove") }}
              </button>
            </li>
          </ol>
        </template>
      </Dropdown>
    </div>
    <span class="line-clamp-2 self-start ps-2 wrap-break-word italic">
      {{
        book.authors.length == 0
          ? t("unknownAuthors")
          : book.authors.join(t("common.separators.spacedComma"))
      }}
    </span>
  </li>
</template>
<script setup lang="ts">
import { PhDotsThreeVertical } from "@phosphor-icons/vue";

import { type Book } from "@/schema";

const { book } = defineProps<{ book: Book }>();

const emit = defineEmits<{ edit: []; open: []; remove: [] }>();

const t = useTranslate("components.BookCard");
</script>
