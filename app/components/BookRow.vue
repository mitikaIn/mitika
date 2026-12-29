<template>
  <li
    class="bg-base-200 has-[>div>button:hover]:bg-base-300 rounded-box relative grid h-full w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 p-2 shadow-md transition-colors">
    <Cover
      :book="book"
      class="rounded-box h-16 w-16" />
    <div class="flex flex-col items-start gap-2">
      <!-- Starting from z-2 as Cover takes up till z-1. -->
      <button
        class="z-2 cursor-pointer text-start font-bold after:absolute after:inset-0"
        @click="emit('open')">
        <span class="line-clamp-2 wrap-break-word">
          {{ book.name }}
        </span>
      </button>

      <span class="line-clamp-2 w-full wrap-break-word italic">
        {{
          book.authors.length == 0
            ? t("unknownAuthors")
            : book.authors.join(t("common.separators.spacedComma"))
        }}
      </span>
    </div>
    <div class="relative z-3 focus-within:z-4">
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
  </li>
</template>
<script setup lang="ts">
import { PhDotsThreeVertical } from "@phosphor-icons/vue";

import { type Book } from "@/schema";

const { book } = defineProps<{ book: Book }>();

const emit = defineEmits<{ edit: []; open: []; remove: [] }>();

const t = useTranslate("components.BookRow");
</script>
