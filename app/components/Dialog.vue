<template>
  <dialog
    class="modal"
    ref="dialog">
    <div
      :class="[width, maxWidth, height, maxHeight]"
      class="modal-box p-4"
      ref="root">
      <slot />
    </div>
  </dialog>
</template>
<script setup lang="ts">
const {
  height = "aspect-[calc(100dvw/100dvh)]",
  maxHeight = "max-h-[90dvh]",
  maxWidth = "max-w-[64rem]",
  width = "w-[90dvw]",
} = defineProps<{ height?: string; maxHeight?: string; maxWidth?: string; width?: string }>();

const dialog = useTemplateRef("dialog");
const root = useTemplateRef("root");

defineExpose({ hide, show, toggle, root });

function hide() {
  dialog.value?.close();
}

function show() {
  dialog.value?.showModal();
}

function toggle() {
  if (dialog.value?.open) hide();
  else show();
}
</script>
