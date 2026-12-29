<template>
  <PhMusicNotes v-if="type == ItemType.Audio" />
  <PhFileText v-else-if="type == ItemType.Pdf" />
  <AssertNotReached
    v-else
    :message="`unknown type ${type}`" />
</template>
<script setup lang="ts">
import { PhFileText, PhMusicNotes } from "@phosphor-icons/vue";

import { ItemType } from "@/schema";

const { type } = defineProps<{ type: ItemType }>();
</script>
