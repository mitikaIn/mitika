<template>
  <Placeholder
    class="grow"
    :description="t('description')"
    :title="t('title')">
    <PhSmileySad class="size-24" />
    <template #extra>
      <button
        class="btn btn-primary"
        @click="navigateTo('/')">
        <PhHouse class="size-6" />
        {{ t("actions.home") }}
      </button>
    </template>
  </Placeholder>
</template>
<script setup lang="ts">
import { PhSmileySad, PhHouse } from "@phosphor-icons/vue";

const t = useTranslate("components.BookNotFound");
</script>
