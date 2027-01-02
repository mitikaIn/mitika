<template>
  <div
    ref="root"
    style="touch-action: pan-x pan-y"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp">
    <slot />
  </div>
</template>
<script setup lang="ts">
import { useLogger } from "@/logging";

const { navigable } = defineProps<{ navigable: boolean }>();

const { debug } = useLogger("pdfViewport");

let x = 0;
let y = 0;
let navigating = false;

const root = useTemplateRef("root");

watch(() => navigable, onNavigableChange);

onMounted(() => onNavigableChange);

function onNavigableChange() {
  if (root.value == null) return;

  debug(`navigable changed to ${navigable}`);
  if (navigable) root.value.style.cursor = "grab";
  else root.value.style.cursor = "auto";
}

function onPointerDown(event: PointerEvent) {
  if (!navigable) return;
  if (event.pointerType != "mouse") return;
  if (event.button != 0) return;

  debug("navigation begins");
  if (root.value == null) return;

  root.value.style.cursor = "grabbing";
  navigating = true;
  x = event.x;
  y = event.y;
}

function onPointerUp(event: PointerEvent) {
  if (root.value == null) return;

  if (!navigating) return;
  if (event.pointerType != "mouse") return;

  debug("navigation ends");
  root.value.style.cursor = "grab";
  navigating = false;
  x = 0;
  y = 0;
}

function onPointerMove(event: PointerEvent) {
  if (root.value == null) return;

  if (!navigating) return;
  if (event.pointerType != "mouse") return;

  const deltaX = x - event.x;
  const deltaY = y - event.y;
  x = event.x;
  y = event.y;
  root.value.scrollBy(deltaX, deltaY);
}
</script>
