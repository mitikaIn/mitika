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
          for="hours">
          {{ t("fields.position.label") }}
        </label>
        <div class="flex w-full flex-row gap-2">
          <input
            v-model="hours"
            class="input basis-2/4"
            id="hours"
            :max="maxHours"
            min="0"
            :placeholder="t('fields.position.hours')"
            type="number" />
          <input
            v-model="minutes"
            class="input basis-1/4"
            max="60"
            min="0"
            :placeholder="t('fields.position.minutes')"
            type="number" />
          <input
            v-model="seconds"
            class="input basis-1/4"
            max="60"
            min="0"
            :placeholder="t('fields.position.seconds')"
            type="number" />
        </div>
        <label class="label">
          <input
            v-model="pause"
            class="checkbox"
            type="checkbox" />
          {{ t("fields.pause") }}
        </label>
        <button
          class="btn btn-primary"
          @click="onClick">
          {{ t("actions.go") }}
        </button>
      </fieldset>
    </div>
  </Dialog>
</template>
<script setup lang="ts">
import { PhX } from "@phosphor-icons/vue";

import { type AudioPosition } from "@/schema";

const { duration, playing, position } = defineProps<{
  duration: number;
  playing: boolean;
  position: AudioPosition;
}>();

const emit = defineEmits<{ change: [position: AudioPosition, play: boolean] }>();

const t = useTranslate("components.Audio.GoToDialog");

const hours = ref(0);
const minutes = ref(0);
const seconds = ref(0);
const pause = ref(false);

const dialog = useTemplateRef("dialog");

const maxHours = computed(() => Math.floor(duration / 3600));

defineExpose({ toggle });

function onClick() {
  const value = Math.max(
    Math.min(hours.value * 3600 + minutes.value * 60 + seconds.value, duration),
    0,
  );
  emit("change", [value], !pause.value);
  dialog.value?.hide();
}

function toggle() {
  let [delta] = position;
  hours.value = Math.floor(delta / 3600);
  delta = delta % 3600;
  minutes.value = Math.floor(delta / 60);
  delta = delta % 60;
  seconds.value = Math.floor(delta);

  pause.value = !playing;

  dialog.value?.toggle();
}
</script>
