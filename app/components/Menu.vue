<template>
  <ol
    :class="{
      'flex-col': orientation == 'vertical',
      'w-full flex-row': orientation == 'horizontal',
    }"
    class="flex items-center overflow-hidden"
    ref="ol">
    <slot />
    <MenuDropdown
      v-show="overflowing"
      :dropdownClasses="dropdownClasses"
      :dropdownId="dropdownId" />
    <li
      class="absolute h-0 w-0 overflow-hidden"
      inert>
      <ol class="flex">
        <MenuDropdown
          :dropdownClasses="dropdownClasses"
          dropdownId=""
          ref="dropdown" />
      </ol>
    </li>
  </ol>
</template>
<script setup lang="ts">
import { MENU_CONTEXT } from "@/keys";
import { debounce } from "@/utils";

const { dropdownClasses = "" } = defineProps<{ dropdownClasses?: string }>();

const dropdownId = useId();

const observer = new ResizeObserver(debounce(onResize));
let itemsLength = 0;

const orientation = ref("horizontal");
const overflowing = ref(true);
const rowItemsLength = ref(0);

const ol = useTemplateRef("ol");
const dropdown = useTemplateRef("dropdown");

provide(MENU_CONTEXT, { dropdownId, mounted, unmounted, isRowNode });

onMounted(() => {
  if (ol.value == null) return;
  observer.observe(ol.value);
});

function mounted() {
  itemsLength += 1;
}

function unmounted() {
  itemsLength -= 1;
}

function isRowNode(index: number) {
  return index < rowItemsLength.value;
}

function size(element: HTMLElement) {
  if (orientation.value == "horizontal") return element.offsetWidth;
  else if (orientation.value == "vertical") return element.offsetHeight;
  else throw new Error(`unknown orientation ${orientation}`);
}

function onResize() {
  if (!ol.value || !dropdown.value?.element || itemsLength === 0) return;

  const style = window.getComputedStyle(ol.value);
  const gap = parseFloat(style.columnGap) || 0;
  orientation.value = style.flexDirection == "row" ? "horizontal" : "vertical";

  const totalSize = size(ol.value);
  const itemSize = size(dropdown.value.element);
  if (totalSize === 0 || itemSize === 0) return;

  const maxSlots = Math.floor((totalSize + gap) / (itemSize + gap));

  if (maxSlots >= itemsLength) {
    overflowing.value = false;
    rowItemsLength.value = itemsLength;
  } else {
    overflowing.value = true;
    rowItemsLength.value = Math.max(0, maxSlots - 1);
  }
}
</script>
