<template>
  <li>
    <button class="btn btn-ghost flex h-auto w-auto flex-col gap-2 p-2">
      <span class="pdfPage">
        <img
          v-show="previewUrl"
          class="pdfTint object-contain"
          :src="previewUrl || undefined" />
      </span>
      <span>{{ t("position", { name: page.name, index: page.index + 1 }) }}</span>
    </button>
  </li>
</template>
<script setup lang="ts">
import { type PdfPage } from "@/schema";

import { type Task, TaskCancelledError, type MuPdf } from "./muPdf";

const { muPdf, page, visible } = defineProps<{ muPdf: MuPdf; page: PdfPage; visible: boolean }>();

const t = useTranslate("components.Pdf.PreviewsDialogItem");

let task: Task<Blob> | null = null;

const previewUrl = ref<string | null>(null);

watch(() => visible, onVisibleChange, { immediate: true });

onUnmounted(() => {
  onInvisible();
});

function onVisibleChange() {
  if (visible) onVisible();
  else onInvisible();
}

async function onVisible() {
  task = muPdf.getPreview(page.index);

  try {
    const preview = await task.output;
    previewUrl.value = URL.createObjectURL(preview);
  } catch (error) {
    if (error instanceof TaskCancelledError) return;
    throw error;
  }

  task = null;
}

function onInvisible() {
  if (task) {
    task.cancel();
    task = null;
  }

  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value);
    previewUrl.value = null;
  }
}
</script>
