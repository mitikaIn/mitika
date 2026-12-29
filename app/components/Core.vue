<template>
  <div
    class="flex grow flex-col"
    :data-theme="theme"
    ref="root">
    <NuxtLoadingIndicator
      color="var(--color-primary)"
      errorColor="var(--color-error)" />
    <NuxtPage class="grow" />
  </div>
</template>
<script setup lang="ts">
import { useDatabase } from "@/database";
import { INITIAL_HISTORY_LENGTH, SETTINGS } from "@/keys";
import { useLogger } from "@/logging";

const database = useDatabase();
const { debug } = useLogger("core");

const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

const dark = ref(false);
const settings = ref(await database.getSettings());
const themeColor = ref("");

const root = useTemplateRef("root");

const theme = computed(() => {
  if (dark.value) return settings.value.app.theme.dark;
  else return settings.value.app.theme.light;
});

provide(INITIAL_HISTORY_LENGTH, window.history.length);
provide(SETTINGS, settings);

watch(
  settings,
  async () => {
    database.setSettings(toRaw(settings.value));
  },
  { deep: true },
);

watch(theme, onThemeChange, { flush: "post" });

onMounted(() => {
  prefersDark.addEventListener("change", onSchemeChange);

  onSchemeChange();
  onThemeChange();

  useSeoMeta({ themeColor: themeColor });
});

onUnmounted(() => {
  prefersDark.removeEventListener("change", onSchemeChange);
});

async function onThemeChange() {
  if (!root.value) return;

  const style = window.getComputedStyle(root.value);
  const bgColor = style.backgroundColor;
  debug(`changing themeColor to ${bgColor} (${theme.value})`);
  themeColor.value = bgColor;
}

function onSchemeChange() {
  debug(`dark color scheme preference changed to ${prefersDark.matches}`);
  dark.value = prefersDark.matches;
}
</script>
