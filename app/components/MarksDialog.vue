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
        <MarksDialogItem
          v-for="mark in marks"
          :key="mark.id"
          :mark="mark"
          @change="(name: string) => onChange(mark, name)"
          @open="onOpen(mark)"
          @remove="onRemove(mark)" />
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
import { type Mark, type Item, ObjectType } from "@/schema";

const { item } = defineProps<{ item: Item }>();

const emit = defineEmits<{ open: [mark: Mark]; refresh: [] }>();

const t = useTranslate("components.MarksDialog");
const database = useDatabase();

const LIMIT = 100;

const filter = ref({ query: "" });
const offset = ref(0);

const {
  loading,
  length,
  data: marks,
  refresh: reload,
} = usePaginator("marksDialog", filter, offset, LIMIT, fetchMarksLength, fetchMarks, postRefresh);

const dialog = useTemplateRef("dialog");

const placeholder = computed(() => {
  const title = t("empty.title");
  const description =
    filter.value.query.length == 0 ? t("empty.description") : t("empty.noMatches");
  return { title, description };
});

defineExpose({ refresh, toggle });

async function onChange(mark: Mark, name: string) {
  mark.name = name;
  await database.putObject(toRaw(mark));
  emit("refresh");
}

async function onOpen(mark: Mark) {
  emit("open", mark);
  dialog.value?.hide();
}

async function onRemove(mark: Mark) {
  await database.delObject(toRaw(mark));
  emit("refresh");
}

async function fetchMarksLength(filter: { query: string }) {
  return await database.getObjectsLength(item.id, ObjectType.Mark, filter.query);
}

async function fetchMarks(filter: { query: string }, offset: number, limit: number) {
  return await database.getObjects(item.id, ObjectType.Mark, filter.query, offset, limit);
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
