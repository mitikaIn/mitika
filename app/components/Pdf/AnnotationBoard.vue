<template>
  <div
    :class="{ 'cursor-crosshair touch-none': options.on }"
    ref="element" />
</template>
<script setup lang="ts">
import { useDatabase } from "@/database";
import { AssetType } from "@/schema";

import { AnnotationTool } from "./common";
import { ANNOTATION_OPTIONS } from "./keys";

const { height, index, width } = defineProps<{ height: number; index: number; width: number }>();

const options = inject(ANNOTATION_OPTIONS)!;

const database = useDatabase();

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let drawing = false;
let lastX = 0;
let lastY = 0;
let visible = false;

const element = useTemplateRef("element");

watch(
  () => options.value.on,
  () => {
    if (options.value.on) return;
    drawing = false;
    save(options.value.bookId, options.value.id);
  },
);

defineExpose({ setVisible });

function onPointerDown(event: PointerEvent) {
  if (!options.value.on) return;

  canvas?.setPointerCapture(event.pointerId);
  drawing = true;

  lastX = event.offsetX * window.devicePixelRatio;
  lastY = event.offsetY * window.devicePixelRatio;

  ctx?.beginPath();
  ctx?.moveTo(lastX, lastY);
  ctx?.closePath();
  ctx?.stroke();
}

function onPointerMove(event: PointerEvent) {
  if (!drawing) return;
  if (ctx == null) return;

  const { color, opacity, size, tool } = options.value;

  ctx.globalAlpha = opacity / 100;
  ctx.globalCompositeOperation = "source-over";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = size;
  ctx.shadowBlur = 0;
  ctx.strokeStyle = color;

  if (tool == AnnotationTool.Eraser) {
    ctx.globalCompositeOperation = "destination-out";
  } else if (tool == AnnotationTool.Highlighter) {
    ctx.lineCap = "square";
  } else if (tool == AnnotationTool.Neon) {
    ctx.shadowColor = color;
    ctx.shadowBlur = size * 2;
    ctx.strokeStyle = "white";
  } else if (tool == AnnotationTool.Pencil) {
  } else {
    throw new Error(`unknown tool ${tool}`);
  }

  ctx.beginPath();
  ctx.moveTo(lastX, lastY);

  lastX = event.offsetX * window.devicePixelRatio;
  lastY = event.offsetY * window.devicePixelRatio;
  ctx.lineTo(lastX, lastY);
  ctx.closePath();
  ctx.stroke();
}

function onPointerUp(event: PointerEvent) {
  drawing = false;
  canvas?.releasePointerCapture(event.pointerId);
}

function setupCanvas() {
  canvas = document.createElement("canvas");
  canvas.width = window.devicePixelRatio * width;
  canvas.height = window.devicePixelRatio * height;
  canvas.classList.add("w-full", "h-full");

  ctx = canvas.getContext("2d");

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);

  element.value?.append(canvas);
}

async function onVisible() {
  setupCanvas();

  const annotation = await database.getItemAsset(
    options.value.bookId,
    options.value.id,
    AssetType.PdfAnnotation,
    `${index}`,
  );

  if (annotation == null) return;

  const url = URL.createObjectURL(annotation);
  const img = document.createElement("img");
  img.addEventListener("load", () => {
    ctx?.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);
  });
  img.src = url;
}

function save(bookId: string, id: string) {
  canvas?.toBlob(async (blob) => {
    if (blob == null) return;

    await database.putItemAsset(bookId, id, AssetType.PdfAnnotation, `${index}`, blob);
  }, "image/png");
}

function onInvisible() {
  if (canvas == null) return;

  save(options.value.bookId, options.value.id);
  ctx = null;
  canvas.remove();
  canvas = null;
}

function setVisible(newVisible: boolean) {
  if (visible == newVisible) return;

  visible = newVisible;
  if (visible) onVisible();
  else onInvisible();
}
</script>
