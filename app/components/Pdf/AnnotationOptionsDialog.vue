<template>
  <Dialog
    height="h-auto"
    maxWidth="max-w-[32rem]"
    ref="dialog">
    <div class="flex flex-col gap-4">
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
      <fieldset class="fieldset">
        <legend class="fieldset-legend">
          {{ t("tool.title") }}
        </legend>
        <div class="grid grid-cols-2 gap-2">
          <label class="label">
            <input
              v-model="tool"
              class="radio"
              type="radio"
              :value="AnnotationTool.Pencil" />
            <PhPencil class="size-6" />
            <span>
              {{ t("tool.pencil") }}
            </span>
          </label>
          <label class="label">
            <input
              v-model="tool"
              class="radio"
              type="radio"
              :value="AnnotationTool.Highlighter" />
            <PhHighlighter class="size-6" />
            <span>
              {{ t("tool.highlighter") }}
            </span>
          </label>
          <label class="label">
            <input
              v-model="tool"
              class="radio"
              type="radio"
              :value="AnnotationTool.Neon" />
            <PhPen class="size-6" />
            <span>
              {{ t("tool.neon") }}
            </span>
          </label>
          <label class="label">
            <input
              v-model="tool"
              class="radio"
              type="radio"
              :value="AnnotationTool.Eraser" />
            <PhEraser class="size-6" />
            <span>
              {{ t("tool.eraser") }}
            </span>
          </label>
        </div>
      </fieldset>
      <fieldset class="fieldset">
        <legend class="fieldset-legend">
          {{ t("stroke.title") }}
        </legend>
        <label class="label">
          <span>
            {{ t("stroke.color") }}
          </span>
          <input
            :disabled="tool == AnnotationTool.Eraser"
            v-model="color"
            type="color" />
        </label>
        <label
          class="label"
          for="size">
          {{ t("stroke.size") }}
        </label>
        <div class="flex w-full flex-row items-center gap-2">
          <span>{{ MIN_SIZE }}</span>
          <span class="grow text-center font-bold">{{ size }}</span>
          <span>{{ MAX_SIZE }}</span>
        </div>
        <input
          v-model.number="size"
          class="range w-full"
          id="size"
          :max="MAX_SIZE"
          :min="MIN_SIZE"
          :step="SIZE_STEP"
          type="range" />
        <label
          class="label"
          for="opacity">
          {{ t("stroke.opacity") }}
        </label>
        <div class="flex w-full flex-row items-center gap-2">
          <span>{{ MIN_OPACITY }}</span>
          <span class="grow text-center font-bold">{{ opacity }}</span>
          <span>{{ MAX_OPACITY }}</span>
        </div>
        <input
          v-model.number="opacity"
          class="range w-full"
          id="opacity"
          :max="MAX_OPACITY"
          :min="MIN_OPACITY"
          :step="OPACITY_STEP"
          type="range" />
      </fieldset>
      <fieldset>
        <legend class="fieldset-legend">
          {{ t("preview.title") }}
        </legend>
        <div
          class="rounded-box flex min-h-6 w-full flex-row items-center justify-center bg-[repeating-conic-gradient(silver_0_25%,white_0_50%)] bg-size-[1rem_1rem]">
          <div
            class="p-2"
            :style="previewStyle" />
        </div>
      </fieldset>
    </div>
  </Dialog>
</template>
<script setup lang="ts">
import { PhPen, PhX, PhPencil, PhEraser, PhHighlighter } from "@phosphor-icons/vue";

import { AnnotationTool } from "./common";

const t = useTranslate("components.Pdf.AnnotationOptionsDialog");

const tool = defineModel<AnnotationTool>("tool", { default: AnnotationTool.Pencil });
const color = defineModel<string>("color", { default: "" });
const size = defineModel<number>("size", { default: 0 });
const opacity = defineModel<number>("opacity", { default: 0 });

const MIN_SIZE = 1;
const MAX_SIZE = 100;
const SIZE_STEP = 1;
const MIN_OPACITY = 1;
const MAX_OPACITY = 100;
const OPACITY_STEP = 1;

interface Configuration {
  color: string;
  size: number;
  opacity: number;
}

const configs: Map<AnnotationTool, Configuration> = new Map();

const dialog = useTemplateRef("dialog");

const previewStyle = computed(() => {
  const width = size.value;
  const height = size.value;
  const borderRadius = tool.value == AnnotationTool.Highlighter ? 0 : 100;
  let bgColor = tool.value == AnnotationTool.Eraser ? "transparent" : color.value;
  let shadowBlur = 0;
  let shadowColor = "";

  if (tool.value == AnnotationTool.Neon) {
    bgColor = "white";
    shadowBlur = size.value;
    shadowColor = color.value;
  }

  return {
    "background-color": bgColor,
    "border-radius": `${borderRadius}%`,
    "box-shadow": `0px 0px ${shadowBlur}px ${shadowColor}`,
    height: `${height}px`,
    opacity: opacity.value / 100,
    width: `${width}px`,
  };
});

watch(
  tool,
  (newTool, oldTool) => {
    if (oldTool != undefined)
      configs.set(oldTool, { color: color.value, size: size.value, opacity: opacity.value });

    if (newTool == AnnotationTool.Eraser) {
      color.value = "white";
      size.value = 48;
      opacity.value = 100;
    } else if (newTool == AnnotationTool.Highlighter) {
      color.value = "yellow";
      size.value = 32;
      opacity.value = 50;
    } else if (newTool == AnnotationTool.Neon) {
      color.value = "purple";
      size.value = 16;
      opacity.value = 50;
    } else if (newTool == AnnotationTool.Pencil) {
      color.value = "black";
      size.value = 16;
      opacity.value = 100;
    } else {
      throw new Error(`unknown tool ${newTool}`);
    }

    const config = configs.get(newTool);
    if (config == undefined) return;

    color.value = config.color;
    size.value = config.size;
    opacity.value = config.opacity;
  },
  { immediate: true },
);

defineExpose({ toggle });

function toggle() {
  dialog.value?.toggle();
}
</script>
