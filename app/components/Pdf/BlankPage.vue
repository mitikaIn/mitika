<template>
  <li
    class="pdfPage pdfCarouselItem"
    :style="{ '--height': `${page.height}px`, '--width': `${page.width}px` }" />
</template>
<script setup lang="ts">
import { type PdfPage } from "@/schema";

const { page } = defineProps<{ page: PdfPage }>();
</script>
