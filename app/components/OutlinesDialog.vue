<template>
  <Dialog ref="dialog">
    <div class="flex min-h-full flex-col gap-4">
      <div class="flex flex-row gap-2">
        <button class="btn invisible">
          <PhX class="size-6" />
        </button>
        <TitleBar
          class="grow"
          subtitle=""
          :title="t('title')" />
        <button
          class="btn btn-ghost"
          @click="dialog?.hide()">
          <PhX class="size-6" />
        </button>
      </div>
      <Search
        v-model="query"
        class="w-full shrink-0"
        :loading="false"
        :placeholder="t('search.placeholder')" />
      <ul
        v-auto-animate
        class="menu peer w-full flex-col flex-nowrap">
        <OutlinesDialogItem
          v-for="outline in outlines == null ? [] : outlines.content"
          :outline="outline"
          :query="query"
          @open="onOpen" />
      </ul>
      <Placeholder
        class="hidden grow peer-empty:flex"
        :description="placeholder.description"
        :title="placeholder.title">
        <PhList class="size-24" />
      </Placeholder>
    </div>
  </Dialog>
</template>
<script setup lang="ts">
import { PhX, PhList } from "@phosphor-icons/vue";

import { useDatabase } from "@/database";
import { type Outlines, type Outline, InfoType, type Item } from "@/schema";

const { item } = defineProps<{ item: Item }>();

const emit = defineEmits<{ open: [outline: Outline] }>();

const t = useTranslate("components.OutlinesDialog");
const database = useDatabase();

const query = ref("");
const outlines = shallowRef<Outlines | null>(null);

const dialog = useTemplateRef("dialog");

const placeholder = computed(() => {
  const title = t("empty.title");
  const description = query.value.length == 0 ? t("empty.description") : t("empty.noMatches");
  return { title, description };
});

defineExpose({ toggle });

onMounted(async () => {
  outlines.value = await database.getInfo(item.id, InfoType.Outlines);
});

function onOpen(outline: Outline) {
  emit("open", outline);
  dialog.value?.hide();
}

function toggle() {
  dialog.value?.toggle();
}
</script>
