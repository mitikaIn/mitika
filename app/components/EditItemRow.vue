<template>
  <li class="list-row items-center">
    <template v-if="editing">
      <input
        v-model.trim="name"
        class="input list-col-grow w-full"
        :placeholder="t('fields.name.placeholder')"
        @keyup.enter="onSaveClick"
        @keyup.esc="onCancelClick" />
      <div class="list-col-wrap flex flex-row justify-end gap-2">
        <button
          class="btn btn-ghost"
          :disabled="name.length == 0"
          @click="onSaveClick">
          <PhCheck class="size-6" />
        </button>
        <button
          class="btn btn-ghost"
          @click="onCancelClick">
          <PhX class="size-6" />
        </button>
      </div>
    </template>
    <template v-else>
      <ItemIcon
        class="size-6"
        :type="item.type" />
      <p class="font-semibold">
        {{ item.name }}
      </p>
      <Dropdown
        buttonClasses="btn-ghost"
        dropdownClasses="dropdown-end">
        <template #button>
          <PhDotsThreeVertical class="size-6" />
        </template>
        <template #content>
          <ol class="menu bg-base-200 rounded-box w-64 shadow-md">
            <li>
              <button
                v-show="position != 0"
                @click="emit('move', position, position - 1)">
                {{ t("actions.moveUp") }}
              </button>
            </li>
            <li>
              <button
                v-show="position != length - 1"
                @click="emit('move', position, position + 1)">
                {{ t("actions.moveDown") }}
              </button>
            </li>
            <li>
              <button @click="editing = true">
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
    </template>
  </li>
</template>
<script setup lang="ts">
import { PhCheck, PhX, PhDotsThreeVertical } from "@phosphor-icons/vue";

import { type Item } from "@/schema";

const { position, length, item } = defineProps<{ item: Item; length: number; position: number }>();

const emit = defineEmits<{
  change: [name: string];
  move: [src: number, dst: number];
  remove: [];
}>();

const t = useTranslate("components.EditItemRow");

const editing = ref(false);
const name = ref(item.name);

function onSaveClick() {
  emit("change", name.value);
  editing.value = false;
}

function onCancelClick() {
  name.value = item.name;
  editing.value = false;
}
</script>
