<template>
  <li ref="element">
    <Dropdown
      buttonClasses="btn-ghost"
      :dropdownClasses="dropdownClasses">
      <template #button>
        <PhDotsThreeVertical class="size-6" />
      </template>
      <template #content>
        <ol
          :id="dropdownId"
          class="menu bg-base-200 rounded-box min-w-64 shadow-md">
          <slot />
        </ol>
      </template>
    </Dropdown>
  </li>
</template>
<script setup lang="ts">
import { PhDotsThreeVertical } from "@phosphor-icons/vue";

const { dropdownId, dropdownClasses } = defineProps<{
  dropdownId: string;
  dropdownClasses: string;
}>();

const element = useTemplateRef("element");

defineExpose({ element });
</script>
