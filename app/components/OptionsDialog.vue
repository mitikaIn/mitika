<template>
  <Dialog
    height="h-auto"
    maxWidth="max-w-[32rem]"
    ref="dialog">
    <div class="flex flex-col gap-4">
      <div class="flex flex-row gap-2">
        <button class="btn invisible">
          <PhX class="size-6" />
        </button>
        <TitleBar
          class="grow"
          :title="t('title')" />
        <button
          class="btn btn-ghost"
          @click="dialog?.hide()">
          <PhX class="size-6" />
        </button>
      </div>
      <fieldset class="fieldset">
        <label
          class="label"
          for="layout">
          {{ t("layout.label") }}
        </label>
        <select
          v-model="layout"
          class="select w-full"
          id="layout">
          <option
            disabled
            value="">
            {{ t("layout.placeholder") }}
          </option>
          <option :value="Layout.Card">{{ t("layout.card") }}</option>
          <option :value="Layout.Row">{{ t("layout.row") }}</option>
        </select>
        <label
          class="label"
          for="sort"
          >{{ t("sort.label") }}</label
        >
        <select
          v-model="sort"
          class="select w-full"
          id="sort">
          <option
            disabled
            value="">
            {{ t("sort.placeholder") }}
          </option>
          <option :value="Sort.Alphabetical">{{ t("sort.alphabetical") }}</option>
          <option :value="Sort.ReverseAlphabetical">{{ t("sort.reverseAlphabetical") }}</option>
          <option :value="Sort.RecentFirst">{{ t("sort.recentFirst") }}</option>
          <option :value="Sort.RecentLast">{{ t("sort.recentLast") }}</option>
        </select>
        <template v-if="allTags.size != 0">
          <label class="label">
            {{ t("tags") }}
          </label>
          <ol class="flex flex-row flex-wrap gap-2">
            <li v-for="tag of allTags">
              <input
                v-model="tags"
                :aria-label="tag"
                class="btn"
                type="checkbox"
                :value="tag" />
            </li>
          </ol>
        </template>
      </fieldset>
    </div>
  </Dialog>
</template>
<script setup lang="ts">
import { PhX } from "@phosphor-icons/vue";

import { Sort, Layout } from "@/schema/settings";

const { allTags } = defineProps<{ allTags: Set<string> }>();

const layout = defineModel<Layout>("layout");
const sort = defineModel<Sort>("sort");
const tags = defineModel<Set<string>>("tags");

const t = useTranslate("components.OptionsDialog");

const dialog = useTemplateRef("dialog");

defineExpose({ toggle });

function toggle() {
  dialog.value?.toggle();
}
</script>
