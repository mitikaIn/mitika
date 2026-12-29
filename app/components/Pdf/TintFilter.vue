<template>
  <div class="absolute h-0 w-0">
    <svg class="h-px w-px">
      <defs>
        <filter
          color-interpolation-filters="sRGB"
          :id="filterId">
          <feColorMatrix
            type="matrix"
            :values="matrixValues" />
        </filter>
      </defs>
    </svg>
  </div>
</template>
<script setup lang="ts">
import { type PdfColorScheme } from "@/schema";

import { palette } from "./utils";

const { colorScheme, filterId } = defineProps<{ colorScheme: PdfColorScheme; filterId: string }>();

const matrixValues = computed(() => {
  const { foreground: black, background: white } = palette(colorScheme);

  const blackR = black.red / 255;
  const blackG = black.green / 255;
  const blackB = black.blue / 255;

  const whiteR = white.red / 255;
  const whiteG = white.green / 255;
  const whiteB = white.blue / 255;

  const rDiff = whiteR - blackR;
  const gDiff = whiteG - blackG;
  const bDiff = whiteB - blackB;

  return [
    `${rDiff} 0        0        0 ${blackR}`,
    `0        ${gDiff} 0        0 ${blackG}`,
    `0        0        ${bDiff} 0 ${blackB}`,
    `0        0        0        1 0`,
  ].join(" ");
});
</script>
