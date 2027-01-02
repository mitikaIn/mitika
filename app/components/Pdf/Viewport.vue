<template>
  <div
    ref="root"
    style="touch-action: pan-x pan-y"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { useLogger } from "@/logging";

const { maxScale, minScale, navigable } = defineProps<{
  maxScale: number;
  minScale: number;
  navigable: boolean;
}>();

const scale = defineModel<number>({ default: 1 });

const { debug } = useLogger("pdfViewport");

const touches = new Map<number, { x: number; y: number }>();
const mouses = new Map<number, { x: number; y: number }>();

let currentScale = 1;
let pinch: {
  target: Element | null;
  x: number;
  y: number;
  startDistance: number;
  startScale: number;
} | null = null;

const root = useTemplateRef("root");

watch(() => navigable, onNavigableChange);
watch(scale, onScaleChange);

onMounted(() => {
  onNavigableChange();
  onScaleChange();
});

function onNavigableChange() {
  if (root.value == null) return;

  debug(`navigable changed to ${navigable}`);
  if (navigable) root.value.style.cursor = "grab";
  else root.value.style.cursor = "auto";
}

function onScaleChange() {
  currentScale = scale.value;
  root.value?.style.setProperty("--scale", `${scale.value}`);
}

function syncInteracting() {
  if (root.value == null) return;

  const active = touches.size > 0 || mouses.size > 0;
  if (active) {
    root.value.classList.add("[&_*]:!transition-none");
    root.value.style.scrollBehavior = "auto";
    root.value.style.scrollSnapType = "none";
  } else {
    root.value.classList.remove("[&_*]:!transition-none");
    root.value.style.removeProperty("scroll-behavior");
    root.value.style.removeProperty("scroll-snap-type");
  }

  root.value.style.touchAction = touches.size >= 2 ? "none" : "pan-x pan-y";
}

function onMouseDown(event: PointerEvent) {
  if (root.value == null) return;
  if (!navigable) return;
  if (event.button != 0) return;

  debug(`${event.pointerId} mouse down`);

  mouses.set(event.pointerId, { x: event.x, y: event.y });

  syncInteracting();
  root.value.style.cursor = "grabbing";
}

function onTouchDown(event: PointerEvent) {
  debug(`${event.pointerId} touch down`);

  touches.set(event.pointerId, { x: event.x, y: event.y });
  syncInteracting();
}

function onPointerDown(event: PointerEvent) {
  if (event.pointerType == "mouse") onMouseDown(event);
  else if (event.pointerType == "touch") onTouchDown(event);
}

function onMouseMove(event: PointerEvent) {
  if (root.value == null) return;
  if (!navigable) return;
  if ((event.buttons & 1) !== 1) return;

  const data = mouses.get(event.pointerId);
  if (data == undefined) return;

  const deltaX = data.x - event.x;
  const deltaY = data.y - event.y;
  data.x = event.x;
  data.y = event.y;
  root.value.scrollBy(deltaX, deltaY);
}

function onTouchMove(event: PointerEvent) {
  if (root.value == null) return;

  const current = touches.get(event.pointerId);
  if (current == undefined) return;

  current.x = event.x;
  current.y = event.y;

  if (touches.size != 2) return;

  const [a, b] = touches.values();
  if (a == undefined || b == undefined) return;

  const distance = Math.hypot(a.x - b.x, a.y - b.y);
  if (distance <= 0) return;

  const midX = (a.x + b.x) / 2;
  const midY = (a.y + b.y) / 2;

  if (pinch == null) {
    const hit = document.elementFromPoint(midX, midY)?.closest("li.pdfPage") ?? null;
    const target = hit != null && root.value.contains(hit) ? hit : null;
    const rect = target?.getBoundingClientRect();

    pinch =
      target != null && rect != null && rect.width > 0 && rect.height > 0
        ? {
            target,
            x: (midX - rect.left) / rect.width,
            y: (midY - rect.top) / rect.height,
            startDistance: distance,
            startScale: currentScale,
          }
        : { target: null, x: midX, y: midY, startDistance: distance, startScale: currentScale };
    return;
  }

  const nextScale = Math.min(
    Math.max(pinch.startScale * (distance / pinch.startDistance), minScale),
    maxScale,
  );

  if (nextScale != currentScale) {
    currentScale = nextScale;
    root.value.style.setProperty("--scale", `${currentScale}`);
  }

  if (pinch.target != null && root.value.contains(pinch.target)) {
    const after = pinch.target.getBoundingClientRect();
    root.value.scrollBy(
      after.left + pinch.x * after.width - midX,
      after.top + pinch.y * after.height - midY,
    );
  } else {
    root.value.scrollBy(pinch.x - midX, pinch.y - midY);
    pinch.x = midX;
    pinch.y = midY;
  }
}

function onPointerMove(event: PointerEvent) {
  if (event.pointerType == "mouse") onMouseMove(event);
  else if (event.pointerType == "touch") onTouchMove(event);
}

function onMouseUp(event: PointerEvent) {
  if (root.value == null) return;
  if (!navigable) return;
  if (event.button != 0) return;

  debug(`${event.pointerId} mouse up`);

  mouses.delete(event.pointerId);

  syncInteracting();
  root.value.style.cursor = "grab";
}

function onTouchUp(event: PointerEvent) {
  debug(`${event.pointerId} touch up`);

  const hadMultiple = touches.size >= 2;
  touches.delete(event.pointerId);
  syncInteracting();

  if (hadMultiple && touches.size <= 1) {
    pinch = null;
    scale.value = currentScale;
  }
}

function onPointerUp(event: PointerEvent) {
  if (event.pointerType == "mouse") onMouseUp(event);
  else if (event.pointerType == "touch") onTouchUp(event);
}
</script>
