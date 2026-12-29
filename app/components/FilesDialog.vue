<template>
  <Dialog
    height="h-auto"
    maxWidth="max-w-[32rem]"
    ref="dialog"
    @close="onClose">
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
      <div class="flex flex-col gap-2">
        <p>
          {{ status }}
        </p>
        <p
          v-if="unknownFileTypes.length != 0"
          class="bg-base-200 rounded-box text-mono max-h-[50dvh] w-full p-2">
          {{ unknownFileTypes.join(t("common.separators.spacedComma")) }}
        </p>
        <button
          class="btn btn-primary"
          @click="onOpenClick">
          {{ t("actions.open") }}
        </button>
        <input
          class="hidden"
          ref="input"
          type="file"
          @cancel.stop="onFilesCancel"
          @change="onFilesChange" />
      </div>
    </div>
  </Dialog>
</template>
<script setup lang="ts">
import { PhX } from "@phosphor-icons/vue";

const t = useTranslate("components.FilesDialog");

let request: PromiseWithResolvers<FileList | null> | null = null;
const requestFileTypes: Set<string> = new Set();

const status = ref(t("status.waiting"));
const unknownFileTypes = ref<string[]>([]);

const dialog = useTemplateRef("dialog");
const input = useTemplateRef("input");

defineExpose({ choose });

function resolve(files: FileList | null) {
  request?.resolve(files);
  request = null;
  requestFileTypes.clear();
  unknownFileTypes.value = [];
}

function onClose() {
  if (request == null) return;

  resolve(null);
}

function onOpenClick() {
  unknownFileTypes.value = [];
  status.value = t("status.waiting");
  input.value?.click();
}

function onFilesCancel() {
  status.value = t("errors.noFiles");
  unknownFileTypes.value = [];
}

function onFilesChange() {
  if (input.value == null) return;
  if (request == null) throw new Error("unknown request");

  if (!input.value.files) {
    resolve(null);
    return;
  }

  unknownFileTypes.value = [];

  for (const file of input.value.files) {
    if (!requestFileTypes.has(file.type))
      unknownFileTypes.value.push(`${file.name} (${file.type})`);
  }

  if (unknownFileTypes.value.length != 0) {
    status.value = t("errors.unknownFiles");
    return;
  }

  resolve(input.value.files);

  dialog.value?.hide();
}

function choose(fileTypes: string[], allowMultiple: boolean): Promise<FileList | null> {
  if (input.value == null) return Promise.resolve(null);
  if (request != null) resolve(null);

  request = Promise.withResolvers();
  for (const fileType of fileTypes) requestFileTypes.add(fileType);
  input.value.accept = fileTypes.join(",");
  input.value.multiple = allowMultiple;

  status.value = t("status.waiting");

  dialog.value?.show();
  input.value.click();

  return request.promise;
}
</script>
