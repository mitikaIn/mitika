<template>
  <div class="flex min-h-dvh flex-col">
    <main class="flex max-w-xl grow flex-col items-center justify-center gap-2 self-center p-4">
      <h1 class="text-center font-bold">
        {{ t("title") }}
      </h1>
      <p>
        {{ t("description") }}
      </p>
      <textarea class="textarea max-h-[25vh] w-full font-mono">
        {{ error }}
      </textarea>
      <div class="flex flex-wrap justify-center gap-2">
        <a
          class="btn btn-primary"
          :href="NEW_ISSUE_URL"
          target="_blank">
          {{ t("actions.report") }}
        </a>
        <button
          class="btn btn-secondary"
          @click="navigateTo('/')">
          {{ t("actions.restart") }}
        </button>
      </div>
    </main>
  </div>
</template>
<script setup lang="ts">
import type { NuxtError } from "#app";
import { NEW_ISSUE_URL } from "@/data";

const { error } = defineProps<{ error: NuxtError }>();

const t = useTranslate("error");
</script>
