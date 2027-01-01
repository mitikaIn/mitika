<template>
  <Dialog ref="dialog">
    <div class="flex min-h-full flex-col gap-4">
      <div class="flex flex-row gap-2">
        <button
          class="btn btn-ghost"
          @click="onDownloadClick">
          <PhDownloadSimple class="size-6" />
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
      <ol class="flex flex-row flex-wrap gap-2 font-mono">
        <li v-for="level of levels">
          <label class="label">
            <input
              v-model="selectedLevels"
              :class="checkboxClassForLevel(level)"
              class="checkbox"
              type="checkbox"
              :value="level" />
            {{ level }}
          </label>
        </li>
        <li v-for="component of components">
          <label class="label">
            <input
              v-model="selectedComponents"
              class="checkbox"
              type="checkbox"
              :value="component" />
            {{ component }}
          </label>
        </li>
      </ol>
      <ol class="bg-base-200 rounded-box grow p-2 font-mono">
        <li v-for="log of reversedLogs">
          <span
            :class="spanClassForLevel(log.level)"
            class="inline-block"
            :style="{ width: `${maxLevelLength}ch` }">
            {{ log.level }}
          </span>
          {{ " " }}
          <span>{{ formatDate(log.date) }}</span>
          {{ " " }}
          <span class="font-semibold">{{ log.component }}</span>
          {{ " " }}
          <span>{{ log.message }}</span>
        </li>
        <li v-if="reversedLogs.length == 0">
          {{ t("empty") }}
        </li>
      </ol>
    </div>
  </Dialog>
</template>
<script setup lang="ts">
import { PhX, PhDownloadSimple } from "@phosphor-icons/vue";

import { NAME, VERSION } from "@/data";
import { Level, logs } from "@/logging";

const t = useTranslate("components.LogsDialog");

const levels = Object.values(Level);
const maxLevelLength = levels.reduce((length, level) => Math.max(length, level.length), 0);

const selectedLevels = ref(new Set());
const selectedComponents = ref(new Set());

const dialog = useTemplateRef("dialog");

const components = computed(() => {
  return new Set(logs.value.map((log) => log.component));
});

const filteredLogs = computed(() => {
  return logs.value.filter(
    (log) =>
      (selectedLevels.value.size == 0 || selectedLevels.value.has(log.level)) &&
      (selectedComponents.value.size == 0 || selectedComponents.value.has(log.component)),
  );
});

const reversedLogs = computed(() => {
  return filteredLogs.value.reverse();
});

defineExpose({ toggle });

function onDownloadClick() {
  const a = document.createElement("a");
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(filteredLogs.value, null, 2)], { type: "application/json" }),
  );
  a.href = url;
  a.download = `${NAME}_${VERSION}_logs.json`;
  a.click();
}

function checkboxClassForLevel(level: Level): string {
  if (level == Level.Debug) return "checkbox-info";
  else if (level == Level.Info) return "checkbox-success";
  else if (level == Level.Warn) return "checkbox-warning";
  else if (level == Level.Error) return "checkbox-error";
  else throw new Error(`unknown level ${level}`);
}

function spanClassForLevel(level: Level): string {
  if (level == Level.Debug) return "text-info";
  else if (level == Level.Info) return "text-success";
  else if (level == Level.Warn) return "text-warning";
  else if (level == Level.Error) return "text-error";
  else throw new Error(`unknown level ${level}`);
}

function formatDate(date: Date) {
  return date.toISOString().slice("YYYY-MM-DDT".length, -"Z".length);
}

function toggle() {
  dialog.value?.toggle();
}
</script>
