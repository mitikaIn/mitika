<template>
  <Dialog
    ref="dialog"
    @close="model = query">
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
        v-model="query"
        class="w-full shrink-0"
        :loading="loading"
        :placeholder="t('search.placeholder')" />
      <ol
        v-auto-animate
        class="menu peer w-full flex-col flex-nowrap">
        <PdfSearchDialogItem
          v-for="result of results"
          :key="`${query}/${result.index}/${result.y}/${result.x}`"
          :label="formatPosition([result.index, 0, 0])"
          :result="result"
          @click="onClick(result)" />
      </ol>
      <Placeholder
        class="hidden grow peer-empty:flex"
        :description="placeholder.description"
        :title="placeholder.title">
        <PhListMagnifyingGlass class="size-24" />
      </Placeholder>
      <div
        v-show="results.length != 0"
        class="join self-center">
        <button
          class="join-item btn"
          :disabled="loading || fromPage == null || fromPage == 0"
          @click="onPrevClick">
          {{ t("actions.previous") }}
        </button>
        <button
          class="join-item btn"
          disabled>
          {{ range }}
        </button>
        <button
          class="join-item btn"
          :disabled="loading || toPage == null || toPage == length - 1"
          @click="onNextClick">
          {{ t("actions.next") }}
        </button>
      </div>
    </div>
  </Dialog>
</template>
<script setup lang="ts">
import { PhX, PhListMagnifyingGlass } from "@phosphor-icons/vue";

import { FORMAT_POSITION } from "@/keys";
import { useLogger } from "@/logging";
import { type PdfPosition } from "@/schema";

import { type Task, TaskCancelledError, type SearchLineResult, MuPdf } from "./muPdf";

const { length, muPdf } = defineProps<{ length: number; muPdf: MuPdf }>();

const emit = defineEmits<{ open: [position: PdfPosition] }>();

const model = defineModel<string>();

const t = useTranslate("components.Pdf.SearchDialog");
const { debug } = useLogger("pdfSearchDialog");

const formatPosition = inject(FORMAT_POSITION)!;

let task: Task<SearchLineResult[]> | null = null;
const history: number[] = [];

const query = ref("");
const loading = ref(false);
const results = ref<SearchLineResult[]>([]);
const fromPage = ref<number | null>(null);
const toPage = ref<number | null>(null);

const dialog = useTemplateRef("dialog");

const placeholder = computed(() => {
  if (query.value.length == 0)
    return { title: t("empty.noQuery.title"), description: t("empty.noQuery.description") };
  else if (loading.value) return { title: t("status.searching"), description: "" };
  else return { title: t("empty.noResults.title"), description: t("empty.noResults.description") };
});

const range = computed(() => {
  const fromPageLabel = fromPage.value != null ? formatPosition([fromPage.value, 0, 0]) : "";
  const toPageLabel = toPage.value != null ? formatPosition([toPage.value, 0, 0]) : "";
  return t("range", { fromPage: fromPageLabel, toPage: toPageLabel });
});

defineExpose({ toggle });

watch(query, onQueryChanged);

function onClick(result: SearchLineResult) {
  emit("open", [result.index, result.x, result.y]);
  dialog.value?.hide();
}

async function search(start: number) {
  if (task != null) {
    task.cancel();
    task = null;
  }

  if (query.value.length == 0) {
    results.value = [];
    return;
  }

  debug(`searching from ${start} for ${query.value}`);

  let resultsLength = 0;

  loading.value = true;
  fromPage.value = start;

  let i;
  for (i = start; i < length; i++) {
    task = muPdf.searchLines(i, query.value);
    let pageResults;
    try {
      pageResults = await task.output;
    } catch (error) {
      if (error instanceof TaskCancelledError) return;
      throw error;
    }
    task = null;

    debug(`page ${i} gave ${pageResults.length} results`);

    if (pageResults.length > 0 && resultsLength == 0) results.value = [];

    for (const result of pageResults) results.value.push(result);
    resultsLength += pageResults.length;

    toPage.value = i;

    const LIMIT = 100;
    if (resultsLength >= LIMIT) {
      debug(`stopping search as results length ${resultsLength} >= limit ${LIMIT}`);
      break;
    }
  }

  loading.value = false;
}

function reset() {
  if (task) {
    task.cancel();
    task = null;
    loading.value = false;
  }

  history.splice(0);
  fromPage.value = null;
  toPage.value = null;
  results.value = [];
}

function onPrevClick() {
  const start = history.pop();
  if (start == undefined) throw new Error("empty search history");
  search(start);
}

function onNextClick() {
  if (fromPage.value == null || toPage.value == null) throw new Error("unknown state");
  history.push(fromPage.value);
  search(toPage.value + 1);
}

function onLengthChanged() {
  query.value = "";
  reset();
}

function onQueryChanged() {
  reset();
  search(0);
}

function toggle() {
  dialog.value?.toggle();
}
</script>
