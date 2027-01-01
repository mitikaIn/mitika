<template>
  <li
    class="pdfPage"
    :data-index="page.index"
    ref="element"
    :style="{ '--width': `${page.width}px`, '--height': `${page.height}px` }">
    <div class="bg-base-200 z-0">
      <span
        class="absolute"
        ref="cursor" />
    </div>
    <img
      v-show="previewUrl"
      class="pdfTint z-1 max-w-none"
      :src="previewUrl || undefined" />
    <PdfAnnotationBoard
      :class="annotationOptions.on ? 'z-4' : 'z-3'"
      :index="page.index"
      :height="page.height"
      ref="board"
      :width="page.width" />
    <svg
      :class="annotationOptions.on ? 'z-3' : 'z-4'"
      class="fill-info/50"
      ref="searchOverlay"
      :viewbox="`0 0 ${page.width} ${page.height}`" />
    <div
      v-show="!annotationOptions.on"
      class="z-5"
      ref="nodesOverlay" />
  </li>
</template>
<script lang="ts">
export interface InstanceData {
  element: HTMLElement;
  setVisible: (visible: boolean) => void;
  scrollTo: (x: number, y: number) => void;
}
</script>
<script setup lang="ts">
import { useLogger } from "@/logging";
import type { PdfPage, PdfPosition } from "@/schema";

import { ANNOTATION_OPTIONS } from "./keys";
import {
  type ImageBlock,
  type MuPdf,
  type Node,
  type Quad,
  type Task,
  TaskCancelledError,
} from "./muPdf";

const { muPdf, page, query, scale } = defineProps<{
  muPdf: MuPdf;
  page: PdfPage;
  query: string;
  scale: number;
}>();

const emit = defineEmits<{
  externalLinkClick: [uri: string];
  internalLinkClick: [position: PdfPosition];
  mounted: [data: InstanceData];
}>();

const annotationOptions = inject(ANNOTATION_OPTIONS)!;

const { debug } = useLogger("pdfPage");

let visible = false;
let canvas: HTMLCanvasElement | null = null;
let getImageTask: Task<ImageBitmap> | null = null;
let searchTask: Task<Quad[][]> | null = null;
let getPreviewTask: Task<Blob> | null = null;
let getNodesTask: Task<Node[]> | null = null;

const previewUrl = ref<string | null>(null);

const element = useTemplateRef("element");
const cursor = useTemplateRef("cursor");
const board = useTemplateRef("board");
const searchOverlay = useTemplateRef("searchOverlay");
const nodesOverlay = useTemplateRef("nodesOverlay");

watch(() => scale, loadImage);
watch(() => query, loadSearch);

onMounted(() => {
  if (element.value == null) return;
  emit("mounted", { element: element.value, setVisible, scrollTo });
});

onBeforeUnmount(() => {
  setVisible(false);
});

async function loadImage() {
  if (getImageTask != null) {
    getImageTask.cancel();
    getImageTask = null;
  }

  if (element.value == null) return;
  if (!visible) return;

  debug(`loading image for ${page.index}`);

  if (canvas == null) {
    canvas = document.createElement("canvas");
    canvas.style.opacity = "100%";
    canvas.style.zIndex = "2";
    canvas.classList.add("pdfTint");
    element.value.append(canvas);
  }

  canvas.width = window.devicePixelRatio * scale * page.width;
  canvas.height = window.devicePixelRatio * scale * page.height;

  getImageTask = muPdf.getImage(page.index, window.devicePixelRatio * scale);
  try {
    const image = await getImageTask.output;
    const ctx = canvas.getContext("bitmaprenderer");
    ctx?.transferFromImageBitmap(image);
  } catch (error) {
    if (error instanceof TaskCancelledError) return;
    throw error;
  }
  getImageTask = null;

  debug(`loaded image for ${page.index}`);
}

async function loadSearch() {
  if (searchTask != null) {
    searchTask.cancel();
    searchTask = null;
  }

  if (searchOverlay.value == null) return;
  if (!visible) return;
  if (query.length == 0) {
    searchOverlay.value.replaceChildren();
    return;
  }

  debug(`loading search for ${page.index}`);

  searchTask = muPdf.search(page.index, query);
  let results: Quad[][] = [];
  try {
    results = await searchTask.output;
  } catch (error) {
    if (error instanceof TaskCancelledError) return;
    throw error;
  }
  searchTask = null;

  const fragment = new DocumentFragment();
  for (const result of results) {
    for (const quad of result) {
      const [ulx, uly, urx, ury, llx, lly, lrx, lry] = quad;
      const polygon = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
      const points = `${ulx},${uly} ${urx},${ury} ${lrx},${lry} ${llx},${lly}`;
      polygon.setAttribute("points", points);
      fragment.append(polygon);
    }
  }
  searchOverlay.value.replaceChildren(fragment);

  debug(`loaded search for ${page.index}`);
}

async function loadPreview() {
  if (!visible) return;
  if (getPreviewTask != null) return;

  debug(`loading preview for ${page.index}`);

  getPreviewTask = muPdf.getPreview(page.index);
  let preview;
  try {
    preview = await getPreviewTask.output;
  } catch (error) {
    if (error instanceof TaskCancelledError) return;
    throw error;
  }
  getPreviewTask = null;

  previewUrl.value = URL.createObjectURL(preview);

  debug(`loaded preview for ${page.index}`);
}

function onNodeClick(node: Node) {
  if (node.type == "internalLink") emit("internalLinkClick", node.position);
  else if (node.type == "externalLink") emit("externalLinkClick", node.uri);
  else throw new Error(`unknown node type ${node.type}`);
}

function nodeToElement(node: Node): HTMLElement {
  let el;
  let cssClass;
  let z = 0;

  if (node.type == "text") {
    el = document.createElement("span");
    el.textContent = node.text;
    el.style.fontFamily = node.font.family;
    el.style.fontWeight = node.font.weight;
    el.style.fontStyle = node.font.style;
    el.style.fontSize = `${node.font.size}px`;
    el.style.transform = node.transform;
    cssClass = "pdfTextNode";
  } else if (node.type == "internalLink") {
    el = document.createElement("button");
    cssClass = "pdfInternalLinkNode";
    el.addEventListener("click", () => onNodeClick(node));
    z += 1;
  } else if (node.type == "externalLink") {
    el = document.createElement("button");
    cssClass = "pdfExternalLinkNode";
    el.addEventListener("click", () => onNodeClick(node));
    z += 1;
  } else {
    throw new Error(`unknown node type ${node.type}`);
  }

  el.style.left = `${node.bbox.x}px`;
  el.style.top = `${node.bbox.y}px`;
  el.style.width = `${node.bbox.w}px`;
  el.style.height = `${node.bbox.h}px`;
  el.style.zIndex = `${z}`;

  el.classList.add("pdfNode", cssClass);

  return el;
}

async function loadNodes() {
  if (getNodesTask != null) {
    getNodesTask.cancel();
    getNodesTask = null;
  }

  if (nodesOverlay.value == null) return;
  if (!visible) return;

  debug(`loading nodes for ${page.index}`);

  getNodesTask = muPdf.getNodes(page.index);
  let nodes: Node[] = [];
  try {
    nodes = await getNodesTask.output;
  } catch (error) {
    if (error instanceof TaskCancelledError) return;
    throw error;
  }
  getNodesTask = null;

  const fragment = new DocumentFragment();
  for (const node of nodes) {
    const el = nodeToElement(node);
    fragment.append(el);
  }
  nodesOverlay.value.replaceChildren(fragment);

  debug(`loaded nodes for ${page.index}`);
}

async function onVisible() {
  await loadPreview();
  await loadImage();
  board.value?.setVisible(true);
  await loadNodes();
  await loadSearch();
}

function onInvisible() {
  if (searchTask != null) {
    searchTask.cancel();
    searchTask = null;
  }

  searchOverlay.value?.replaceChildren();

  if (getNodesTask != null) {
    getNodesTask.cancel();
    getNodesTask = null;
  }

  nodesOverlay.value?.replaceChildren();

  board.value?.setVisible(false);

  if (getImageTask != null) {
    getImageTask.cancel();
    getImageTask = null;
  }

  if (canvas != null) {
    canvas.width = 0;
    canvas.height = 0;
    canvas.remove();
    canvas = null;
  }

  if (getPreviewTask != null) {
    getPreviewTask.cancel();
    getPreviewTask = null;
  }

  if (previewUrl.value != null) URL.revokeObjectURL(previewUrl.value);
}

function setVisible(newVisible: boolean) {
  if (visible == newVisible) return;

  visible = newVisible;
  debug(`page ${page.index}'s visible is ${visible}`);

  if (visible) onVisible();
  else onInvisible();
}

function scrollTo(x: number, y: number) {
  if (cursor.value == null) return;
  cursor.value.style.left = `${x}px`;
  cursor.value.style.top = `${y}px`;
  cursor.value.scrollIntoView({ inline: "center", block: "center" });
}
</script>
