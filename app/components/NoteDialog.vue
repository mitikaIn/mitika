<template>
  <Dialog
    ref="dialog"
    height="h-auto"
    maxWidth="max-w-[32rem]">
    <div class="flex flex-col gap-4">
      <div class="flex flex-row gap-2">
        <button class="btn invisible">
          <PhX class="size-6" />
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
      <input
        v-model="name"
        class="input w-full"
        :placeholder="t('fields.name.placeholder')" />
      <textarea
        v-model="description"
        class="textarea w-full"
        :placeholder="t('fields.description.placeholder')" />
      <button
        class="btn btn-primary"
        :disabled="name.length == 0"
        @click="onAddClick">
        {{ t("actions.add") }}
      </button>
    </div>
  </Dialog>
</template>
<script setup lang="ts">
import { PhX } from "@phosphor-icons/vue";

import { useDatabase } from "@/database";
import { FORMAT_POSITION } from "@/keys";
import { newNote, type Item } from "@/schema";

const { item } = defineProps<{ item: Item }>();

const emit = defineEmits<{ refresh: [] }>();

const t = useTranslate("components.NoteDialog");
const database = useDatabase();

const formatPosition = inject(FORMAT_POSITION)!;

const name = ref("");
const description = ref("");

const dialog = useTemplateRef("dialog");

defineExpose({ toggle });

async function onAddClick() {
  const note = newNote(item.id, toRaw(item.position), name.value, description.value);
  await database.putObject(note);
  dialog.value?.hide();
  emit("refresh");
}

function toggle() {
  name.value = t("defaults.name", { position: formatPosition(item.position) });
  description.value = t("defaults.description", { name: item.name });
  dialog.value?.toggle();
}
</script>
