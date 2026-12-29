<template>
  <li class="list-row items-center">
    <ItemIcon
      class="size-6"
      :type="item.type" />
    <p class="list-col-grow font-semibold">
      {{ item.name }}
    </p>
    <button
      v-if="open"
      class="btn btn-ghost"
      @click="emit('close')">
      <PhX class="size-6" />
    </button>
    <button
      v-else
      class="btn btn-ghost"
      @click="emit('open')">
      <PhPlay
        v-if="item.type == ItemType.Audio"
        class="size-6" />
      <PhBookOpen
        v-else-if="item.type == ItemType.Pdf"
        class="size-6" />
      <AssertNotReached
        v-else
        :message="`unknown type ${(item as any).type}`" />
    </button>
  </li>
</template>
<script setup lang="ts">
import { PhX, PhPlay, PhBookOpen } from "@phosphor-icons/vue";

import { type Item, ItemType } from "@/schema";

const { item, open } = defineProps<{ item: Item; open: boolean }>();

const emit = defineEmits<{ close: []; open: [] }>();
</script>
