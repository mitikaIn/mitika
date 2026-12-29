<template>
  <Dialog ref="dialog">
    <div class="flex min-h-full flex-col gap-4">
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
      <Search
        v-model="filter.query"
        class="w-full shrink-0"
        :loading="loading"
        :placeholder="t('search.placeholder')" />
      <ol
        v-auto-animate
        class="list peer">
        <NotesDialogItem
          v-for="note in notes"
          :key="note.id"
          :note="note"
          @change="(name, description) => onChange(note, name, description)"
          @open="onOpen(note)"
          @remove="onRemove(note)" />
      </ol>
      <Placeholder
        class="hidden grow peer-empty:flex"
        :description="placeholder.description"
        :title="placeholder.title">
        <PhPlaceholder class="size-24" />
      </Placeholder>
      <Paginator
        v-model="offset"
        :length="length"
        :limit="LIMIT" />
    </div>
  </Dialog>
</template>
<script setup lang="ts">
import { PhX, PhPlaceholder } from "@phosphor-icons/vue";

import { useDatabase } from "@/database";
import { type Note, type Item, ObjectType } from "@/schema";

const { item } = defineProps<{ item: Item }>();

const emit = defineEmits<{ open: [note: Note]; refresh: [] }>();

const t = useTranslate("components.NotesDialog");
const database = useDatabase();

const LIMIT = 100;

const filter = ref({ query: "" });
const offset = ref(0);

const {
  loading,
  length,
  data: notes,
  refresh: reload,
} = usePaginator("notesDialog", filter, offset, LIMIT, fetchNotesLength, fetchNotes, postRefresh);

const dialog = useTemplateRef("dialog");

const placeholder = computed(() => {
  const title = t("empty.title");
  const description =
    filter.value.query.length == 0 ? t("empty.description") : t("empty.noMatches");
  return { title, description };
});

defineExpose({ refresh, toggle });

async function onChange(note: Note, name: string, description: string) {
  note.name = name;
  note.description = description;
  await database.putObject(toRaw(note));
  emit("refresh");
}

async function onOpen(note: Note) {
  emit("open", note);
  dialog.value?.hide();
}

async function onRemove(note: Note) {
  await database.delObject(toRaw(note));
  emit("refresh");
}

async function fetchNotesLength(filter: { query: string }) {
  return await database.getObjectsLength(item.id, ObjectType.Note, filter.query);
}

async function fetchNotes(filter: { query: string }, offset: number, limit: number) {
  return await database.getObjects(item.id, ObjectType.Note, filter.query, offset, limit);
}

function postRefresh() {
  setTimeout(() => {
    if (dialog.value == null || dialog.value.root == null) return;
    dialog.value.root.scrollTop = 0;
  });
}

async function refresh() {
  await reload(true);
}

function toggle() {
  dialog.value?.toggle();
}
</script>
