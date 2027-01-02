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
          {{ t("appearance.title") }}
        </legend>
        <label
          class="label"
          for="scale">
          {{ t("appearance.scale") }}
        </label>
        <div class="flex w-full flex-row items-center gap-2">
          <span>{{ formatScale(MIN_SCALE) }}</span>
          <span class="grow text-center font-bold">{{ formatScale(scale) }}</span>
          <span>{{ formatScale(MAX_SCALE) }}</span>
        </div>
        <input
          v-model.number.lazy="scale"
          class="range w-full"
          id="scale"
          :max="MAX_SCALE"
          :min="MIN_SCALE"
          :step="SCALE_STEP"
          type="range"
          @change="resizePolicy = PdfResizePolicy.None" />
        <label
          class="label"
          for="resizePolicy">
          {{ t("appearance.resizePolicy.label") }}
        </label>
        <select
          v-model="resizePolicy"
          class="select w-full"
          id="resizePolicy">
          <option
            disabled
            value="">
            {{ t("appearance.resizePolicy.placeholder") }}
          </option>
          <option :value="PdfResizePolicy.None">
            {{ t("appearance.resizePolicy.none") }}
          </option>
          <option :value="PdfResizePolicy.FitPage">
            {{ t("appearance.resizePolicy.fitPage") }}
          </option>
          <option :value="PdfResizePolicy.FitWidth">
            {{ t("appearance.resizePolicy.fitWidth") }}
          </option>
          <option :value="PdfResizePolicy.FitHeight">
            {{ t("appearance.resizePolicy.fitHeight") }}
          </option>
        </select>
        <label
          class="label"
          for="layout">
          {{ t("appearance.layout.label") }}
        </label>
        <select
          v-model="layout"
          class="select w-full"
          id="layout">
          <option
            disabled
            value="">
            {{ t("appearance.layout.placeholder") }}
          </option>
          <option :value="PdfLayout.FreeFlow">
            {{ t("appearance.layout.freeFlow") }}
          </option>
          <option :value="PdfLayout.Single">
            {{ t("appearance.layout.single") }}
          </option>
          <option :value="PdfLayout.DualEnd">
            {{ t("appearance.layout.dualEnd") }}
          </option>
          <option :value="PdfLayout.DualStart">
            {{ t("appearance.layout.dualStart") }}
          </option>
        </select>
      </fieldset>
      <fieldset class="fieldset">
        <legend class="fieldset-legend">
          {{ t("interaction.title") }}
        </legend>
        <label
          v-show="hasPointer"
          class="label">
          <input
            v-model="interaction.mode"
            class="radio"
            type="radio"
            :value="PdfInteractionMode.Navigate" />
          {{ t("interaction.mode.navigate") }}
        </label>
        <label
          v-show="hasPointer"
          class="label">
          <input
            v-model="interaction.mode"
            class="radio"
            type="radio"
            :value="PdfInteractionMode.Select" />
          {{ t("interaction.mode.select") }}
        </label>
        <label>
          <input
            v-model="interaction.text"
            :class="interactionOptionsClass"
            class="checkbox"
            :disabled="interaction.mode != PdfInteractionMode.Select"
            type="checkbox" />
          {{ t("interaction.textSelection") }}
        </label>
        <label>
          <input
            v-model="interaction.internalLinks"
            :class="interactionOptionsClass"
            class="checkbox"
            :disabled="interaction.mode != PdfInteractionMode.Select"
            type="checkbox" />
          {{ t("interaction.internalLinks") }}
        </label>
        <label>
          <input
            v-model="interaction.externalLinks"
            :class="interactionOptionsClass"
            class="checkbox"
            :disabled="interaction.mode != PdfInteractionMode.Select"
            type="checkbox" />
          {{ t("interaction.externalLinks") }}
        </label>
      </fieldset>
      <fieldset class="fieldset">
        <legend class="fieldset-legend">
          {{ t("colorScheme.title") }}
        </legend>
        <div class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,8rem),1fr))] gap-2">
          <div
            v-for="value of PdfColorScheme"
            class="flex flex-col gap-2">
            <p
              class="rounded-box w-full p-2 text-xl"
              :style="styleForColorScheme(value)">
              {{ t("colorScheme.sample") }}
            </p>
            <label class="label items-start whitespace-normal">
              <input
                v-model="colorScheme"
                class="radio"
                type="radio"
                :value="value" />
              <span class="wrap-anywhere">
                {{ t(`colorScheme.${value}`) }}
              </span>
            </label>
          </div>
        </div>
      </fieldset>
      <fieldset class="fieldset">
        <legend class="fieldset-legend">
          {{ t("orientation.title") }}
        </legend>
        <div class="grid grid-cols-2 gap-2">
          <label class="label">
            <input
              v-model="rotation"
              class="radio"
              type="radio"
              :value="0" />
            <PhTextAa class="size-12 rotate-0" />
          </label>
          <label class="label">
            <input
              v-model="rotation"
              class="radio"
              type="radio"
              :value="90" />
            <PhTextAa class="size-12 rotate-90" />
          </label>
          <label class="label">
            <input
              v-model="rotation"
              class="radio"
              type="radio"
              :value="180" />
            <PhTextAa class="size-12 rotate-180" />
          </label>
          <label class="label">
            <input
              v-model="rotation"
              class="radio"
              type="radio"
              :value="270" />
            <PhTextAa class="size-12 rotate-270" />
          </label>
        </div>
        <label class="label">
          <input
            v-model="flip"
            class="checkbox"
            type="checkbox" />
          {{ t("orientation.flip") }}
        </label>
      </fieldset>
    </div>
  </Dialog>
</template>
<script setup lang="ts">
import { PhX, PhTextAa } from "@phosphor-icons/vue";

import {
  PdfResizePolicy,
  PdfLayout,
  PdfColorScheme,
  type PdfInteraction,
  PdfInteractionMode,
} from "@/schema";

import { MIN_SCALE, MAX_SCALE, SCALE_STEP } from "./common";
import { palette } from "./utils";

const scale = defineModel<number>("scale", { default: 0 });
const resizePolicy = defineModel<PdfResizePolicy>("resizePolicy");
const layout = defineModel<PdfLayout>("layout");
const interaction = defineModel<PdfInteraction>("interaction", {
  default: () => ({
    mode: PdfInteractionMode.Select,
    text: true,
    internalLinks: true,
    externalLinks: true,
  }),
});
const colorScheme = defineModel<PdfColorScheme>("colorScheme");
const rotation = defineModel<number>("rotation");
const flip = defineModel<boolean>("flip");

const t = useTranslate("components.Pdf.OptionsDialog");

const pointerMedia = window.matchMedia("(pointer: fine)");

const hasPointer = ref(false);

const dialog = useTemplateRef("dialog");

const interactionOptionsClass = computed(() => (hasPointer.value ? "ms-4" : ""));

defineExpose({ toggle });

onMounted(() => {
  pointerMedia.addEventListener("change", onPointerChange);
  onPointerChange();
});

onUnmounted(() => {
  pointerMedia.removeEventListener("change", onPointerChange);
});

function formatScale(value: number): string {
  return Math.round(value * 100).toString();
}

function styleForColorScheme(colorScheme: PdfColorScheme): Record<string, string> {
  const { foreground, background } = palette(colorScheme);
  const style = {
    color: `rgb(${foreground.red}, ${foreground.green}, ${foreground.blue})`,
    "background-color": `rgb(${background.red}, ${background.green}, ${background.blue})`,
  };

  return style;
}

function onPointerChange() {
  hasPointer.value = pointerMedia.matches;
  if (!hasPointer.value) interaction.value.mode = PdfInteractionMode.Select;
}

function toggle() {
  dialog.value?.toggle();
}
</script>
