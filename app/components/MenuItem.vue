<template>
  <Teleport
    defer
    :disabled="inRow"
    :to="`#${context.dropdownId}`">
    <li>
      <button
        :class="{ 'btn btn-ghost': inRow }"
        @click="emit('click')">
        <template v-if="inRow">
          <slot />
        </template>
        <span v-else>{{ label }}</span>
      </button>
    </li>
  </Teleport>
</template>
<script setup lang="ts">
import { MENU_CONTEXT } from "@/keys";

const { index, label } = defineProps<{ index: number; label: string }>();

const emit = defineEmits<{ click: [] }>();

const context = inject(MENU_CONTEXT)!;

const inRow = computed(() => context.isRowNode(index));

onMounted(() => {
  context.mounted();
});

onBeforeUnmount(() => {
  context.unmounted();
});
</script>
