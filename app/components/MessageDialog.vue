<template>
  <Dialog
    height="h-auto"
    maxWidth="max-w-[32rem]"
    ref="dialog"
    @close="onClose">
    <div class="flex flex-col gap-4">
      <TitleBar
        class="grow"
        :title="title" />
      <p>
        {{ message }}
      </p>
      <div class="flex flex-row flex-wrap gap-2 self-end">
        <button
          v-for="button of buttons"
          :class="{
            'btn-error': button.type == ButtonType.Destructive,
            'btn-primary': button.type == ButtonType.Suggested,
          }"
          class="btn"
          :key="button.action"
          @click="onClick(button.action)">
          {{ button.label }}
        </button>
      </div>
    </div>
  </Dialog>
</template>
<script lang="ts">
export enum ButtonType {
  Destructive,
  Normal,
  Suggested,
}

export interface Button {
  action: string;
  label: string;
  type: ButtonType;
}
</script>
<script setup lang="ts">
let request: PromiseWithResolvers<string | null> | null = null;

const title = ref("");
const message = ref("");
const buttons = shallowRef<Button[]>([]);

const dialog = useTemplateRef("dialog");

defineExpose({ show });

function onClose() {
  if (request == null) return;

  request.resolve(null);
  request = null;
}

function onClick(action: string) {
  if (request == null) throw new Error("unknown request");

  dialog.value?.hide();
  request.resolve(action);
  request = null;
}

async function show(newTitle: string, newMessage: string, newButtons: Button[]) {
  if (request != null) {
    request.resolve(null);
    request = null;
  }

  request = Promise.withResolvers();
  title.value = newTitle;
  message.value = newMessage;
  buttons.value = newButtons;

  dialog.value?.show();

  return request.promise;
}
</script>
