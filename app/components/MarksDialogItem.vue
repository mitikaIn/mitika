<template>
  <li
    v-auto-animate
    class="list-row items-center">
    <template v-if="state == State.Display">
      <button
        class="btn btn-ghost list-col-grow flex flex-row flex-wrap justify-start gap-2"
        @click="emit('open')">
        <span class="font-semibold">
          {{ mark.name }}
        </span>
        <span class="italic">
          {{ `(${formatPosition!(mark.position)})` }}
        </span>
      </button>
      <Dropdown
        buttonClasses="btn-ghost"
        dropdownClasses="dropdown-end">
        <template #button>
          <PhDotsThreeVertical class="size-6" />
        </template>
        <template #content>
          <ol class="menu bg-base-200 rounded-box w-64 shadow-md">
            <li>
              <button @click="state = State.Edit">
                {{ t("actions.edit") }}
              </button>
            </li>
            <li>
              <button @click="state = State.Remove">
                {{ t("actions.remove") }}
              </button>
            </li>
          </ol>
        </template>
      </Dropdown>
    </template>
    <template v-else-if="state == State.Edit">
      <input
        v-model.trim="name"
        class="list-col-grow input w-full"
        :placeholder="t('fields.name.placeholder')"
        @keyup.enter="onSaveClick" />
      <div class="list-col-wrap flex flex-row justify-end gap-2">
        <button
          class="btn btn-ghost"
          :disabled="name.length == 0"
          @click="onSaveClick">
          <PhCheck class="size-6" />
        </button>
        <button
          class="btn btn-ghost"
          @click="onCancelClick">
          <PhX class="size-6" />
        </button>
      </div>
    </template>
    <template v-else-if="state == State.Remove">
      <p class="list-col-grow self-center font-semibold">
        {{ t("prompts.remove.title", { name: mark.name }) }}
      </p>
      <div class="list-col-wrap flex flex-row justify-end gap-2">
        <button
          class="btn btn-ghost"
          @click="state = State.Display">
          <PhX class="size-6" />
        </button>
        <button
          class="btn btn-error"
          @click="emit('remove')">
          <PhCheck class="size-6" />
        </button>
      </div>
    </template>
    <AssertNotReached
      v-else
      :message="`unknown state ${state}`" />
  </li>
</template>
<script setup lang="ts">
import {
  PhPencilSimple,
  PhTrashSimple,
  PhCheck,
  PhX,
  PhDotsThreeVertical,
} from "@phosphor-icons/vue";

import { FORMAT_POSITION } from "@/keys";
import { type Mark } from "@/schema";

const { mark } = defineProps<{ mark: Mark }>();

const emit = defineEmits<{ change: [name: string]; open: []; remove: [] }>();

const t = useTranslate("components.MarksDialogItem");

const formatPosition = inject(FORMAT_POSITION);

enum State {
  Display,
  Edit,
  Remove,
}

const state = ref(State.Display);
const name = ref(mark.name);

function onSaveClick() {
  emit("change", name.value);
  state.value = State.Display;
}

function onCancelClick() {
  name.value = mark.name;
  state.value = State.Display;
}
</script>
