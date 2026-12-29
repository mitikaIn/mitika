<template>
  <Dialog
    height="h-auto"
    maxWidth="max-w-[32rem]"
    ref="dialog">
    <div class="flex flex-col gap-4">
      <div class="flex flex-row gap-2">
        <TitleBar
          class="grow"
          :title="t('title')" />
      </div>
      <p class="bg-base-300 rounded-box max-h-[50dvh] overflow-scroll p-2 font-mono">
        {{ uri }}
      </p>
      <p>
        {{ t("message") }}
      </p>
      <div class="flex flex-row gap-2 self-end">
        <a
          class="btn btn-warning"
          :href="uri"
          target="_blank"
          @click="dialog?.hide()">
          {{ t("actions.open") }}
        </a>
        <button
          class="btn"
          @click="dialog?.hide()">
          {{ t("actions.cancel") }}
        </button>
      </div>
    </div>
  </Dialog>
</template>
<script setup lang="ts">
const t = useTranslate("components.OpenUriDialog");

const uri = ref("");

const dialog = useTemplateRef("dialog");

defineExpose({ open });

function open(newUri: string) {
  uri.value = newUri;
  dialog.value?.show();
}
</script>
