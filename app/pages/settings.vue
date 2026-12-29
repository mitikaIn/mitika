<template>
  <div class="flex flex-col gap-4 p-4">
    <header class="flex flex-row items-center gap-2">
      <BackButton />
      <TitleBar
        class="grow"
        :title="t('title')" />
      <BackButton class="invisible" />
    </header>
    <main class="flex w-full max-w-[64rem] grow flex-col gap-4 self-center">
      <fieldset class="fieldset">
        <legend class="fieldset-legend">{{ t("fields.theme.title") }}</legend>
        <label
          class="fieldset-label"
          for="darkMode">
          {{ t("fields.theme.darkMode") }}
        </label>
        <button
          class="btn max-w-max"
          id="darkMode"
          @click="darkModeDialog?.toggle()">
          {{ t(`schema.settings.app.themes.${settings.app.theme.dark}`) }}
        </button>
        <label
          class="fieldset-label"
          for="lightMode">
          {{ t("fields.theme.lightMode") }}
        </label>
        <button
          class="btn max-w-max"
          id="lightMode"
          @click="lightModeDialog?.toggle()">
          {{ t(`schema.settings.app.themes.${settings.app.theme.light}`) }}
        </button>
      </fieldset>
      <fieldset class="fieldset">
        <legend class="fieldset-legend">{{ t("fields.about.title") }}</legend>
        <p>{{ t("app.description") }}</p>
        <label
          class="fieldset-label"
          for="license">
          {{ t("fields.about.license") }}
        </label>
        <a
          class="btn max-w-max"
          :href="LICENSE_URL"
          id="license"
          target="_blank">
          {{ t("fields.about.agpl") }}
        </a>
        <label
          class="fieldset-label"
          for="sourceCode">
          {{ t("fields.about.sourceCode") }}
        </label>
        <a
          class="btn max-w-max"
          :href="REPOSITORY_URL"
          id="sourceCode"
          target="_blank">
          {{ t("fields.about.github") }}
        </a>
      </fieldset>
    </main>
    <ThemeDialog
      v-model="settings.app.theme.dark"
      mode="dark"
      ref="darkModeDialog" />
    <ThemeDialog
      v-model="settings.app.theme.light"
      mode="light"
      ref="lightModeDialog" />
  </div>
</template>
<script setup lang="ts">
import { REPOSITORY_URL, LICENSE_URL } from "@/data";
import { SETTINGS } from "@/keys";

const t = useTranslate("pages.settings");
const settings = inject(SETTINGS)!;

const darkModeDialog = useTemplateRef("darkModeDialog");
const lightModeDialog = useTemplateRef("lightModeDialog");

useSeoMeta({ title: t("title") });
</script>
