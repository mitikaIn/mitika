<template>
  <li
    v-auto-animate
    class="list-row items-center">
    <template v-if="state == State.Display">
      <button
        class="btn btn-ghost list-col-grow flex flex-row flex-wrap justify-start gap-2"
        @click="emit('open')">
        <span class="font-semibold">
          {{ note.name }}
        </span>
        <span class="italic">
          {{ `(${formatPosition(note.position)})` }}
        </span>
      </button>
      <textarea
        v-model="note.description"
        class="textarea list-col-wrap col-span-2 col-start-1 w-full"
        readonly="true" />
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
      <div class="list-col-grow flex flex-col gap-2">
        <input
          v-model.trim="name"
          class="input w-full"
          :placeholder="t('fields.name.placeholder')"
          @keyup.enter="onSaveClick" />
        <textarea
          v-model.trim="description"
          class="textarea w-full"
          :placeholder="t('fields.description.placeholder')" />
        <div class="flex flex-row justify-end gap-2">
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
      </div>
    </template>
    <template v-else-if="state == State.Remove">
      <p class="list-col-grow self-center font-semibold">
        {{ t("prompts.remove.title", { name: note.name }) }}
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
import { PhCheck, PhX, PhDotsThreeVertical } from "@phosphor-icons/vue";

import { FORMAT_POSITION } from "@/keys";
import { type Note } from "@/schema";

const { note } = defineProps<{ note: Note }>();

const emit = defineEmits<{ change: [name: string, description: string]; open: []; remove: [] }>();

const t = useTranslate("components.NotesDialogItem");

const formatPosition = inject(FORMAT_POSITION)!;

enum State {
  Display,
  Edit,
  Remove,
}

const state = ref(State.Display);
const name = ref(note.name);
const description = ref(note.description);

function onSaveClick() {
  emit("change", name.value, description.value);
  state.value = State.Display;
}

function onCancelClick() {
  name.value = note.name;
  description.value = note.description;
  state.value = State.Display;
}
</script>
