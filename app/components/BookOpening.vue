<template>
  <Placeholder
    class="grow"
    description=""
    :title="t('title')">
    <span class="loading loading-spinner size-24" />
  </Placeholder>
</template>
<script setup lang="ts">
const t = useTranslate("components.BookOpening");
</script>
