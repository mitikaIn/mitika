<template>
  <div class="absolute inset-e-4 inset-be-4 z-10">
    <label class="fabCore btn btn-primary btn-circle relative opacity-75">
      <input
        v-model="open"
        class="hidden"
        type="checkbox" />
      <PhLightning
        class="size-6"
        weight="fill" />
    </label>
    <button
      class="btn btn-secondary btn-circle fabPetal [--fabPetalAngle:45deg]"
      @click="onClick">
      <PhLightning class="size-6" />
    </button>
  </div>
</template>
<script setup lang="ts">
import { PhLightning } from "@phosphor-icons/vue";

const emit = defineEmits<{ click: [] }>();

const open = ref(false);

function onClick() {
  emit("click");
  open.value = false;
}
</script>
