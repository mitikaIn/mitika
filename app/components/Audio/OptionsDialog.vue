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
        <label
          class="label"
          for="volume">
          {{ t("volume") }}
        </label>
        <div class="flex w-full flex-row items-center gap-2">
          <span>{{ formatVolume(MIN_VOLUME) }}</span>
          <span class="grow text-center font-bold">{{ formatVolume(volume) }}</span>
          <span>{{ formatVolume(MAX_VOLUME) }}</span>
        </div>
        <input
          v-model.number="volume"
          class="range w-full"
          id="volume"
          :max="MAX_VOLUME"
          :min="MIN_VOLUME"
          :step="VOLUME_STEP"
          type="range" />
        <label
          class="label"
          for="rate"
          >{{ t("rate") }}
        </label>
        <div class="flex w-full flex-row items-center gap-2">
          <span>{{ formatRate(MIN_RATE) }}</span>
          <span class="grow text-center font-bold">{{ formatRate(rate) }}</span>
          <span>{{ formatRate(MAX_RATE) }}</span>
        </div>
        <input
          v-model.number="rate"
          class="range w-full"
          id="rate"
          :max="MAX_RATE"
          :min="MIN_RATE"
          :step="RATE_STEP"
          type="range" />
      </fieldset>
    </div>
  </Dialog>
</template>
<script setup lang="ts">
import { PhX } from "@phosphor-icons/vue";

const volume = defineModel<number>("volume", { default: 0 });
const rate = defineModel<number>("rate", { default: 0 });

const MIN_VOLUME = 0.0;
const MAX_VOLUME = 1.0;
const VOLUME_STEP = 0.01;
const MIN_RATE = 0.25;
const MAX_RATE = 4.0;
const RATE_STEP = 0.25;

const t = useTranslate("components.Audio.OptionsDialog");

const dialog = useTemplateRef("dialog");

defineExpose({ toggle });

function formatVolume(value: number): string {
  return `${Math.round(value * 100)}%`;
}

function formatRate(value: number): string {
  return `${value.toFixed(2)}x`;
}

function toggle() {
  dialog.value?.toggle();
}
</script>
