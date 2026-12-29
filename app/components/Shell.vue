<template>
  <div class="flex min-h-dvh flex-col">
    <Core v-if="ready" />
    <main
      v-else
      class="flex max-w-xl grow flex-col items-center justify-center gap-2 self-center p-4">
      <span class="loading loading-spinner size-24" />
      <p>
        {{ t("status.loading") }}
      </p>
    </main>
  </div>
</template>
<script setup lang="ts">
import { useDatabase } from "@/database";

const t = useTranslate("components.Shell");
const database = useDatabase();

const ready = ref(false);

onMounted(async () => {
  await database.update();
  ready.value = true;
});
</script>
