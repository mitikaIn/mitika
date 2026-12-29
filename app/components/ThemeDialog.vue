<template>
  <Dialog ref="dialog">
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
      <ol
        class="grid grow grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] place-items-center gap-4">
        <li v-for="value in Object.values(Theme)">
          <label class="flex flex-col gap-2">
            <span
              class="bg-base-200 rounded-box flex flex-row gap-2 p-2"
              :data-theme="value">
              <span class="btn btn-primary">A</span>
              <span class="btn btn-secondary">B</span>
              <span class="btn">C</span>
            </span>
            <span class="flex flex-row gap-2">
              <input
                v-model="theme"
                class="radio"
                type="radio"
                :value="value" />
              {{ t(`schema.settings.app.themes.${value}`) }}
            </span>
          </label>
        </li>
      </ol>
    </div>
  </Dialog>
</template>
<script setup lang="ts">
import { PhX } from "@phosphor-icons/vue";

import { Theme } from "@/schema/settings";

const t = useTranslate("components.ThemeDialog");

const theme = defineModel<Theme>();

const dialog = useTemplateRef("dialog");

defineExpose({ toggle });

function toggle() {
  dialog.value?.toggle();
}
</script>
