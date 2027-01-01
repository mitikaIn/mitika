<template>
  <MenuItem
    :index="index"
    :label="annotating ? t('actions.save') : t('actions.annotate')"
    @click="annotating = !annotating">
    <PhHighlighterCircle
      class="size-6"
      :weight="annotating ? 'fill' : 'regular'" />
  </MenuItem>
</template>
<script setup lang="ts">
import { PhHighlighterCircle } from "@phosphor-icons/vue";

const { index } = defineProps<{ index: number }>();

const annotating = defineModel<boolean>();

const t = useTranslate("components.Pdf.AnnotationButton");
</script>
