<template>
  <div
    class="@container flex flex-col gap-2"
    :data-external-links="interaction.externalLinks"
    :data-flip="pdf.flip"
    :data-internal-links="interaction.internalLinks"
    :data-text="interaction.text"
    :style="{
      '--duration': `${DURATION}ms`,
      '--filter': `url(#${tintFilterId})`,
      '--rotation': `${pdf.rotation}deg`,
      '--scale': pdf.scale,
    }">
    <template v-if="state == State.Opening">
      <div class="skeleton grow" />
    </template>
    <template v-else-if="state == State.Opened">
      <div
        v-auto-animate
        class="relative flex min-h-auto grow basis-auto flex-col gap-2 @lg:min-h-0 @lg:basis-0 @lg:flex-row">
        <Menu
          v-show="!focus"
          class="flex-row justify-center gap-2 @lg:flex-col @lg:justify-start"
          direction="start">
          <MenuItem
            :index="0"
            :label="t('actions.outlines')"
            @click="outlinesDialog?.toggle()">
            <PhListNumbers class="size-6" />
          </MenuItem>
          <MenuItem
            :index="1"
            :label="t('actions.options')"
            @click="optionsDialog?.toggle()">
            <PhSliders class="size-6" />
          </MenuItem>
          <MarkButton
            :index="2"
            ref="markButton"
            :item="pdf"
            @refresh="onRefreshMarks" />
          <PdfAnnotationButton
            v-model="annotationOptions.on"
            :index="3" />
          <MenuItem
            :index="4"
            :label="t('actions.addNote')"
            @click="noteDialog?.toggle()">
            <PhNote class="size-6" />
          </MenuItem>
          <MenuItem
            :index="5"
            :label="t('actions.search')"
            @click="searchDialog?.toggle()">
            <PhMagnifyingGlass class="size-6" />
          </MenuItem>
          <MenuItem
            :index="6"
            :label="t('actions.marks')"
            @click="marksDialog?.toggle()">
            <PhBookmarks class="size-6" />
          </MenuItem>
          <MenuItem
            :index="7"
            :label="t('actions.notes')"
            @click="notesDialog?.toggle()">
            <PhNotepad class="size-6" />
          </MenuItem>
          <MenuItem
            :index="8"
            :label="t('actions.close')"
            @click="emit('close')">
            <PhX class="size-6" />
          </MenuItem>
        </Menu>
        <PdfCarousel
          v-model:position="pdf.position"
          v-model:resizePolicy="pdf.resizePolicy"
          v-model:scale="pdf.scale"
          class="grow basis-0 overflow-scroll"
          :interaction="pdf.interaction"
          :layout="pdf.layout"
          :muPdf="muPdf!"
          :pages="pages!"
          :query="query"
          ref="carousel"
          :rotation="pdf.rotation" />
        <button
          v-show="annotationOptions.on"
          class="btn btn-secondary btn-circle absolute inset-e-4 inset-be-1/2 z-10 opacity-75"
          @click="annotationOptionsDialog?.toggle()">
          <PhPalette class="size-6" />
        </button>
        <button
          v-show="!focus"
          class="btn btn-primary btn-circle absolute inset-e-4 inset-be-4 z-10 truncate opacity-75"
          @click="previewsDialog?.toggle()">
          {{ formatPosition(pdf.position) }}
        </button>
        <Teleport :to="`#${focusButtonId}`">
          <button
            class="btn btn-secondary btn-circle fabPetal truncate"
            :style="`--fabPetalAngle: ${focusButtonPetalAngle}`"
            @click="previewsDialog?.toggle()">
            {{ formatPosition(pdf.position) }}
          </button>
        </Teleport>
      </div>
      <OutlinesDialog
        :item="pdf"
        ref="outlinesDialog"
        @open="(o) => onOpenPosition(o.position as PdfPosition)" />
      <PdfOptionsDialog
        v-model:colorScheme="pdf.colorScheme"
        v-model:flip="pdf.flip"
        v-model:interaction="pdf.interaction"
        v-model:layout="pdf.layout"
        v-model:resizePolicy="pdf.resizePolicy"
        v-model:rotation="pdf.rotation"
        v-model:scale="pdf.scale"
        ref="optionsDialog" />
      <PdfAnnotationOptionsDialog
        v-model:color="annotationOptions.color"
        v-model:opacity="annotationOptions.opacity"
        v-model:size="annotationOptions.size"
        v-model:tool="annotationOptions.tool"
        ref="annotationOptionsDialog" />
      <NoteDialog
        :item="pdf"
        ref="noteDialog"
        @refresh="onRefreshNotes" />
      <PdfSearchDialog
        v-model="query"
        :length="pages!.content.length"
        :muPdf="muPdf!"
        ref="searchDialog"
        @open="onOpenPosition" />
      <MarksDialog
        :item="pdf"
        ref="marksDialog"
        @open="(m) => onOpenPosition(m.position as PdfPosition)"
        @refresh="onRefreshMarks" />
      <NotesDialog
        :item="pdf"
        ref="notesDialog"
        @open="(n) => onOpenPosition(n.position as PdfPosition)"
        @refresh="onRefreshNotes" />
      <PdfPreviewsDialog
        :muPdf="muPdf!"
        :pages="pages!"
        ref="previewsDialog"
        @open="onOpenPosition" />
      <PdfTintFilter
        :colorScheme="pdf.colorScheme"
        :filterId="tintFilterId" />
    </template>
    <AssertNotReached
      v-else
      :message="`unknown state ${state}`" />
  </div>
</template>
<script setup lang="ts">
import {
  PhMagnifyingGlass,
  PhListNumbers,
  PhBookmarks,
  PhPalette,
  PhX,
  PhNote,
  PhSliders,
  PhNotepad,
} from "@phosphor-icons/vue";

import { useDatabase } from "@/database";
import { FORMAT_POSITION } from "@/keys";
import { useLogger } from "@/logging";
import {
  AssetType,
  InfoType,
  type Pdf,
  type PdfPages,
  type Position,
  type PdfPosition,
  newOutlines,
  newPdfPages,
  PdfInteractionMode,
} from "@/schema";
import { sanitize } from "@/utils";

import { PREVIEW_SIZE, AnnotationTool } from "./common";
import { ANNOTATION_OPTIONS, type AnnotationOptions } from "./keys";
import { MuPdf } from "./muPdf";

const { focus, focusButtonId, focusButtonPetalAngle, pdf } = defineProps<{
  focus: boolean;
  focusButtonId: string;
  focusButtonPetalAngle: string;
  pdf: Pdf;
}>();

const emit = defineEmits<{
  close: [];
  metadata: [name: string | null, authors: string[], cover: Blob | null];
}>();

const tintFilterId = useId();
const t = useTranslate("components.Pdf.Viewer");
const database = useDatabase();
const { debug } = useLogger("pdfViewer");

const DURATION = 300;
const DEFAULT_ANNOTATION_TOOL = AnnotationTool.Pencil;
const DEFAULT_ANNOTATION_COLOR = "yellow";
const DEFAULT_ANNOTATION_SIZE = 16;
const DEFAULT_ANNOTATION_OPACITY = 50;

enum State {
  Opening,
  Opened,
}

const state = ref(State.Opening);
const muPdf = shallowRef<MuPdf | null>(null);
const pages = shallowRef<PdfPages | null>(null);
const query = ref("");
const annotationOptions = ref<AnnotationOptions>({
  id: "",
  bookId: "",
  on: false,
  tool: DEFAULT_ANNOTATION_TOOL,
  color: DEFAULT_ANNOTATION_COLOR,
  size: DEFAULT_ANNOTATION_SIZE,
  opacity: DEFAULT_ANNOTATION_OPACITY,
});

const outlinesDialog = useTemplateRef("outlinesDialog");
const optionsDialog = useTemplateRef("optionsDialog");
const markButton = useTemplateRef("markButton");
const annotationOptionsDialog = useTemplateRef("annotationOptionsDialog");
const noteDialog = useTemplateRef("noteDialog");
const searchDialog = useTemplateRef("searchDialog");
const marksDialog = useTemplateRef("marksDialog");
const notesDialog = useTemplateRef("notesDialog");
const carousel = useTemplateRef("carousel");
const previewsDialog = useTemplateRef("previewsDialog");

const interaction = computed(() => {
  const select = pdf.interaction.mode == PdfInteractionMode.Select;
  const text = select && pdf.interaction.text;
  const internalLinks = select && pdf.interaction.internalLinks;
  const externalLinks = select && pdf.interaction.externalLinks;
  return { text, internalLinks, externalLinks };
});

provide(ANNOTATION_OPTIONS, annotationOptions);
provide(FORMAT_POSITION, formatPosition);

watch(
  () => pdf,
  async (newPdf, oldPdf) => {
    if (oldPdf) await close(oldPdf);
    await open(newPdf);
  },
  { immediate: true },
);

watch(
  () => pdf,
  async () => {
    await database.putItem(toRaw(pdf));
  },
  { deep: true },
);

async function close(pdf: Pdf) {
  debug(`closing ${pdf.id}`);
  state.value = State.Opening;

  annotationOptions.value.on = false;
  muPdf.value?.close();
  pages.value = null;

  debug("closed");
}

async function open(pdf: Pdf) {
  debug(`opening ${pdf.id}`);
  state.value = State.Opening;

  annotationOptions.value.id = pdf.id;
  annotationOptions.value.bookId = pdf.bookId;

  const content = await database.getItemAsset(pdf.bookId, pdf.id, AssetType.Content, null);
  if (content == null) throw new Error("unknown content");

  muPdf.value = new MuPdf(PREVIEW_SIZE);
  await muPdf.value.open(content);

  if (pdf.openingFirstTime) {
    debug("fetching metadata");
    const metadata = await muPdf.value.getMetadata();
    debug("fetched metadata");

    pages.value = newPdfPages(pdf.id, metadata.pages);
    await database.putInfo(toRaw(pages.value));

    const outlines = newOutlines(pdf.id, metadata.outlines);
    await database.putInfo(outlines);

    if (metadata.cover) {
      metadata.cover = await sanitize(metadata.cover);
      await database.putItemAsset(pdf.bookId, pdf.id, AssetType.Cover, null, metadata.cover);
    }

    if (!pdf.userSetName && metadata.name != null) {
      debug(`setting name to ${metadata.name}`);
      pdf.name = metadata.name;
    }

    pdf.openingFirstTime = false;

    setTimeout(() => emit("metadata", metadata.name, metadata.authors, metadata.cover));
  } else {
    const storedPages = await database.getInfo(pdf.id, InfoType.PdfPages);
    if (storedPages == null) throw new Error(`pages not found for ${pdf.id}`);
    pages.value = storedPages;
  }

  state.value = State.Opened;
  debug("opened");
}

async function onRefreshMarks() {
  await markButton.value?.refresh();
  await marksDialog.value?.refresh();
}

function onOpenPosition(position: PdfPosition) {
  carousel.value?.scrollTo(position);
}

async function onRefreshNotes() {
  await notesDialog.value?.refresh();
}

function formatPosition(position: Position): string {
  if (pages.value == null) return position[0].toString();
  const page = pages.value.content[(position as PdfPosition)[0]]!;
  return page.name;
}
</script>
