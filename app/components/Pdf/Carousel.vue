<template>
  <PdfViewport
    v-model="scale"
    class="pdfCarousel flex flex-col"
    :data-layout="layout"
    :maxScale="MAX_SCALE"
    :minScale="MIN_SCALE"
    :navigable="interaction.mode == PdfInteractionMode.Navigate"
    @scrollend="onScrollEnd">
    <ol
      class="pdfCarouselList"
      :style="{ '--carouselListGapFactor': GAP_FACTOR }"
      ref="ol">
      <PdfBlankPage
        v-if="layout == PdfLayout.DualEnd"
        class="pdfCarouselItem"
        :page="pages.content[0]!" />
      <PdfPage
        v-for="page in pages.content"
        class="pdfCarouselItem"
        :key="page.index"
        :muPdf="muPdf"
        :page="page"
        :query="query"
        :scale="debouncedScale"
        @externalLinkClick="onExternalLinkClick"
        @internalLinkClick="onInternalLinkClick"
        @mounted="onPageMounted" />
      <PdfBlankPage
        v-if="layout == PdfLayout.DualStart && pages.content.length % 2 == 1"
        class="pdfCarouselItem"
        :page="pages.content[pages.content.length - 1]!" />
    </ol>
    <OpenUriDialog ref="openUriDialog" />
  </PdfViewport>
</template>
<script setup lang="ts">
import { useLogger } from "@/logging";
import {
  type PdfInteraction,
  type PdfPages,
  type PdfPosition,
  PdfLayout,
  PdfResizePolicy,
  PdfInteractionMode,
} from "@/schema";
import { debounce } from "@/utils";

import { MIN_SCALE, MAX_SCALE, SCALE_STEP } from "./common";
import { type MuPdf } from "./muPdf";
import { type InstanceData } from "./Page.vue";

const { interaction, layout, muPdf, pages, query } = defineProps<{
  interaction: PdfInteraction;
  layout: PdfLayout;
  muPdf: MuPdf;
  pages: PdfPages;
  query: string;
}>();

const scale = defineModel<number>("scale", { default: 0 });
const resizePolicy = defineModel<PdfResizePolicy>("resizePolicy");
const position = defineModel<PdfPosition>("position", { default: () => [0, 0, 0] });

const { debug } = useLogger("pdfCarousel");

const GAP_FACTOR = 4;

interface Data {
  visible: boolean;
  element: InstanceData["element"];
  setVisible: InstanceData["setVisible"];
  scrollTo: InstanceData["scrollTo"];
}

const onScrollEnd = debounce(onScrollEndTimeout);
let lastPosition: PdfPosition | null = null;
let intersectionObserver: IntersectionObserver | null = null;
const indexToData = new Map<string, Data>();
let resizeObserver: ResizeObserver | null = null;

const debouncedScale = ref(scale.value);

const ol = useTemplateRef("ol");
const openUriDialog = useTemplateRef("openUriDialog");

defineExpose({ scrollTo });

watch(scale, debounce(onScaleChange));
watch(resizePolicy, onResizeTimeout);
watch(() => layout, onResizeTimeout);

onMounted(() => {
  if (ol.value == null || ol.value.parentElement == null) return;

  lastPosition = position.value;
  const root = ol.value.parentElement;

  intersectionObserver = new IntersectionObserver(debounce(onIntersectionTimeout, onIntersection), {
    root,
  });
  for (const data of indexToData.values()) intersectionObserver.observe(data.element);

  resizeObserver = new ResizeObserver(debounce(onResizeTimeout));
  resizeObserver.observe(root);
});

onUnmounted(() => {
  intersectionObserver?.disconnect();
  resizeObserver?.disconnect();
});

function onScrollEndTimeout() {
  if (ol.value == null || ol.value.parentElement == null) return;

  const root = ol.value.parentElement;

  const newPosition: PdfPosition = [position.value[0], root.scrollLeft, root.scrollTop];
  debug(`changing position to ${newPosition}`);
  position.value = newPosition;
}

function onExternalLinkClick(uri: string) {
  openUriDialog.value?.open(uri);
}

function onInternalLinkClick(position: PdfPosition) {
  scrollTo(position);
}

function onPageMounted(instanceData: InstanceData) {
  const { element, setVisible, scrollTo } = instanceData;
  const index = element.dataset.index || "";
  const data = { visible: false, element, setVisible, scrollTo };
  indexToData.set(index, data);

  if (intersectionObserver) intersectionObserver.observe(element);
}

function onScaleChange() {
  debouncedScale.value = Math.round(scale.value * 100) / 100;
  debug(`scale changed to ${debouncedScale.value}`);
}

function restoreLastPosition(root: HTMLElement) {
  if (lastPosition == null) return;

  debug(`restoring last position ${lastPosition}`);
  root.scrollLeft = lastPosition[1];
  root.scrollTop = lastPosition[2];

  lastPosition = null;
}

function scrollTo(position: PdfPosition) {
  const [index, x, y] = position;
  const data = indexToData.get(`${index}`);
  if (!data) throw new Error(`unknown position ${position}`);
  debug(`scrolling to position ${position}`);
  data.scrollTo(x, y);
}

function onResizeTimeout() {
  if (ol.value == null || ol.value.parentElement == null) return;

  const root = ol.value.parentElement;

  if (resizePolicy.value == PdfResizePolicy.None) {
    restoreLastPosition(root);
    return;
  }

  const style = window.getComputedStyle(ol.value);
  let gap = Number(style.gap.substring(0, style.gap.length - "px".length));

  const index = position.value[0];
  let startIndex = null;
  let endIndex = null;

  if (layout == PdfLayout.FreeFlow) {
    startIndex = index;
    gap = 0;
  } else if (layout == PdfLayout.Single) {
    startIndex = index;
    gap = 0;
  } else if (layout == PdfLayout.DualStart) {
    if (index % 2 == 0) {
      startIndex = index;
      endIndex = index + 1;
    } else {
      startIndex = index - 1;
      endIndex = index;
    }
  } else if (layout == PdfLayout.DualEnd) {
    if (index % 2 == 0) {
      startIndex = index - 1;
      endIndex = index;
    } else {
      startIndex = index;
      endIndex = index + 1;
    }
  } else {
    throw new Error(`unknown layout ${layout}`);
  }

  if (startIndex != null && startIndex < 0) startIndex = 0;
  if (endIndex != null && endIndex > pages.content.length - 1) endIndex = pages.content.length - 1;

  let width = 0;
  let height = 0;
  for (const idx of [startIndex, endIndex]) {
    if (idx == null) continue;
    const page = pages.content[idx]!;
    width += page.width;
    height = Math.max(height, page.height);
  }

  if (startIndex != null && endIndex != null) width += gap;

  const { width: totalWidth, height: totalHeight } = root.getBoundingClientRect();

  let newScale = scale.value;
  if (resizePolicy.value == PdfResizePolicy.FitHeight) {
    newScale = totalHeight / height;
  } else if (resizePolicy.value == PdfResizePolicy.FitWidth) {
    newScale = (totalWidth - gap) / width;
  } else if (resizePolicy.value == PdfResizePolicy.FitPage) {
    newScale = Math.min((totalWidth - gap) / width, totalHeight / height);
  } else {
    throw new Error(`unknown resizePolicy ${resizePolicy.value}`);
  }
  newScale = Math.min(Math.max(newScale, MIN_SCALE), MAX_SCALE);

  if (Math.abs(scale.value - newScale) < SCALE_STEP) {
    restoreLastPosition(root);
    return;
  }

  if (lastPosition != null) {
    debug(`not restoring last position precisely as scale changed`);
    lastPosition = null;
  }

  debug(`scaling as per resize policy ${resizePolicy.value} to ${newScale}`);
  scale.value = newScale;

  scrollTo([index, 0, 0]);
}

function onIntersectionTimeout() {
  if (ol.value == null || ol.value.parentElement == null) return;

  const root = ol.value.parentElement;

  let minIndex = Infinity;
  let maxIndex = -Infinity;
  for (const [indexStr, data] of indexToData.entries()) {
    if (!data.visible) continue;
    const index = Number(indexStr);
    minIndex = Math.min(index, minIndex);
    maxIndex = Math.max(index, maxIndex);
  }
  if (minIndex == Infinity || maxIndex == -Infinity) return;

  debug(`settings pages from ${minIndex} to ${maxIndex} as visible`);
  for (const [indexStr, data] of indexToData.entries()) {
    const index = Number(indexStr);
    const visible = minIndex <= index && index <= maxIndex;
    data.setVisible(visible);
  }

  const midIndex = Math.floor((minIndex + maxIndex) / 2);
  const newPosition: PdfPosition = [midIndex, root.scrollLeft, root.scrollTop];
  debug(`changing position to ${newPosition}`);
  position.value = newPosition;
}

function onIntersection(entries: IntersectionObserverEntry[]) {
  for (const entry of entries) {
    const index = (entry.target as HTMLElement).dataset.index ?? "";
    const data = indexToData.get(index);
    if (!data) throw new Error(`unknown element ${index}`);
    data.visible = entry.isIntersecting;
  }
}
</script>
