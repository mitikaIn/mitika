<template>
  <Dialog
    ref="dialog"
    :style="{ '--width': `${PREVIEW_SIZE}px`, '--height': `${PREVIEW_SIZE}px`, '--scale': 1 }"
    @toggle="onToggle">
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
        class="peer grid grid-cols-[repeat(auto-fill,minmax(min(100%,8rem),1fr))] place-items-center gap-4"
        ref="ol">
        <PdfPreviewsDialogItem
          v-for="page of filteredPages"
          :key="page.index"
          :muPdf="muPdf"
          :page="page"
          :visible="visible"
          @click="onClick(page.index)" />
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

import { type PdfPages, type PdfPage, type PdfPosition } from "@/schema";

import { PREVIEW_SIZE } from "./common";
import { type MuPdf } from "./muPdf";

const { muPdf, pages } = defineProps<{ muPdf: MuPdf; pages: PdfPages }>();

const emit = defineEmits<{ open: [position: PdfPosition] }>();

const t = useTranslate("components.Pdf.PreviewsDialog");

const LIMIT = 100;

const filter = ref({ query: "" });
const visible = ref(false);
const offset = ref(0);

const {
  loading,
  length,
  data: filteredPages,
} = usePaginator(
  "pdfPreviewsDialog",
  filter,
  offset,
  LIMIT,
  fetchPagesLength,
  fetchPages,
  postRefresh,
);

const dialog = useTemplateRef("dialog");

const placeholder = computed(() => {
  const title = t("empty.title");
  const description =
    filter.value.query.length == 0 ? t("empty.description") : t("empty.noMatches");
  return { title, description };
});

defineExpose({ toggle });

function onToggle(event: ToggleEvent) {
  visible.value = event.newState == "open";
}

function onClick(index: number) {
  emit("open", [index, 0, 0]);
  dialog.value?.hide();
}

function filterPage(page: PdfPage, query: string): boolean {
  query = query.toLowerCase();
  return (
    page.name.toLowerCase().includes(query) || `${page.index + 1}`.toLowerCase().includes(query)
  );
}

async function fetchPagesLength(filter: { query: string }) {
  let length = 0;

  for (const page of pages.content) {
    if (filterPage(page, filter.query)) length += 1;
  }

  return length;
}

async function fetchPages(filter: { query: string }, offset: number, limit: number) {
  if (limit == 0) return [];

  const filteredPages = [];
  let matched = 0;

  for (let i = 0; i < pages.content.length; i++) {
    const page = pages.content[i]!;
    if (!filterPage(page, filter.query)) continue;

    if (matched >= offset) {
      filteredPages.push(page);
      if (filteredPages.length >= limit) break;
    }

    matched += 1;
  }

  return filteredPages;
}

function postRefresh() {
  setTimeout(() => {
    if (dialog.value == null || dialog.value.root == null) return;
    dialog.value.root.scrollTop = 0;
  });
}

function toggle() {
  dialog.value?.toggle();
}
</script>
