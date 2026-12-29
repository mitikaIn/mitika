<template>
  <div class="flex flex-col gap-2">
    <audio
      class="hidden"
      :playbackRate="rate"
      ref="audio"
      :src="src"
      :volume="volume"
      @error="onError"
      @loadedmetadata="onLoadedMetadata"
      @pause="onPause"
      @play="onPlay"
      @timeupdate="onTimeUpdate" />
    <div class="flex flex-row justify-between">
      <span>{{ formatPosition(position) }}</span>
      <span>{{ formatPosition([duration]) }}</span>
    </div>
    <input
      v-model.number="position[0]"
      class="range w-full"
      :max="duration"
      min="0"
      type="range" />
  </div>
</template>
<script setup lang="ts">
import { FORMAT_POSITION } from "@/keys";
import { type AudioPosition } from "@/schema";

const { src, rate, volume } = defineProps<{ rate: number; src: string; volume: number }>();

const emit = defineEmits<{ tick: [] }>();

const position = defineModel<AudioPosition>("position", { default: () => [0] });
const duration = defineModel<number>("duration", { default: 0 });
const playing = defineModel<boolean>("playing");

const formatPosition = inject(FORMAT_POSITION)!;

let intervalId = 0;

const audio = useTemplateRef("audio");

watch(playing, async () => {
  if (!audio.value) {
    playing.value = false;
    return;
  }

  if (playing.value) {
    try {
      await audio.value.play();
      const TICK_DURATION = 5_000;
      intervalId = setInterval(onTick, TICK_DURATION);
    } catch (error) {
      playing.value = false;
      if (!(error instanceof DOMException)) throw error;
      if (error.name != "NotAllowedError") throw error;
    }
  } else {
    audio.value.pause();
    clearInterval(intervalId);
    intervalId = 0;
  }
});

watch(
  position,
  () => {
    if (!audio.value) return;

    const currentTime = audio.value.currentTime;
    const delta = Math.abs(currentTime - position.value[0]);
    const THRESHOLD = 0.5;
    if (delta < THRESHOLD) return;
    audio.value.currentTime = position.value[0];
  },
  { deep: true },
);

function onTick() {
  emit("tick");
}

function onError() {
  if (audio.value == null || audio.value.error == null) return;
  playing.value = false;
  throw audio.value.error;
}

function onLoadedMetadata() {
  if (audio.value == null) return;
  audio.value.currentTime = position.value[0];
  duration.value = audio.value.duration;
}

function onPause() {
  playing.value = false;
}

function onPlay() {
  playing.value = true;
}

function onTimeUpdate() {
  if (audio.value == null) return;
  position.value[0] = Math.round(audio.value.currentTime);
}
</script>
