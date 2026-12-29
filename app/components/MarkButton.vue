<template>
  <MenuItem
    :index="index"
    :label="marked ? t('actions.unmark') : t('actions.mark')"
    @click="onClick">
    <PhBookmarkSimple
      class="size-6"
      :weight="marked ? 'fill' : 'regular'" />
  </MenuItem>
</template>
<script setup lang="ts">
import { PhBookmarkSimple } from "@phosphor-icons/vue";

import { useDatabase } from "@/database";
import { FORMAT_POSITION } from "@/keys";
import { type Mark, newMark, type Item, ObjectType, hashPosition } from "@/schema";

const { index, item } = defineProps<{ index: number; item: Item }>();

const emit = defineEmits<{ refresh: [] }>();

const t = useTranslate("components.MarkButton");
const database = useDatabase();

const formatPosition = inject(FORMAT_POSITION)!;

const marks = shallowRef(new Map());

const marked = computed(() => marks.value.has(hashPosition(item.type, item.position, false)));

defineExpose({ refresh });

onMounted(refresh);

async function onClick() {
  const mark = marks.value.get(hashPosition(item.type, item.position, false));

  if (mark) {
    await database.delObject(toRaw(mark));
  } else {
    const mark = newMark(
      item.id,
      toRaw(item.position),
      t("defaults.name", { position: formatPosition(item.position) }),
    );
    await database.putObject(mark);
  }

  emit("refresh");
}

async function refresh() {
  const allMarks = await database.getObjects(
    item.id,
    ObjectType.Mark,
    "",
    0,
    Number.MAX_SAFE_INTEGER,
  );
  const keyValuePairs: [string, Mark][] = allMarks.map((mark) => [
    hashPosition(item.type, mark.position, false),
    mark,
  ]);
  marks.value = new Map(keyValuePairs);
}
</script>
