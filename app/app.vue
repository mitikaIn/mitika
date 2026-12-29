<template>
  <Shell />
</template>
<script setup lang="ts">
const t = useTranslate("app");

useHead({ titleTemplate: (title) => (title ? t("titleTemplate", { title }) : t("name")) });
</script>
