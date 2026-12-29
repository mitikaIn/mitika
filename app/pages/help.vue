<template>
  <div class="flex flex-col gap-4 p-4">
    <Placeholder
      class="grow"
      :description="t('placeholder.description')"
      :title="t('placeholder.title')">
      <PhCrane class="size-24" />
      <template #extra>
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
            {{ t("actions.home") }}
          </button>
        </div>
      </template>
    </Placeholder>
  </div>
</template>
<script setup lang="ts">
import { PhCrane } from "@phosphor-icons/vue";

import { NEW_ISSUE_URL } from "@/data";

const t = useTranslate("pages.help");

useSeoMeta({ title: t("title") });
</script>
