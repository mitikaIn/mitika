<template>
  <div class="@container flex flex-col gap-2">
    <template v-if="state == State.Opening">
      <!-- Height is based on empirical measurement. -->
      <div class="skeleton h-42 lg:h-28" />
    </template>
    <template v-else-if="state == State.Opened">
      <AudioPlayback
        v-model:duration="duration"
        v-model:playing="playing"
        v-model:position="audio.position"
        :rate="audio.rate"
        :src="src!"
        :volume="audio.volume"
        @tick="onTick" />
      <div class="flex flex-col items-center gap-2 @lg:flex-row @lg:items-start">
        <div class="join flex flex-row gap-2">
          <button
            class="join-item btn btn-ghost"
            :disabled="audio.position[0] < SEEK_STEP"
            @click="onSeek([audio.position[0] - SEEK_STEP])">
            {{ t("actions.rewind10s") }}
          </button>
          <label class="join-item swap swap-rotate btn btn-ghost">
            <input
              v-model="playing"
              type="checkbox" />
            <PhPause class="swap-on size-6" />
            <PhPlay class="swap-off size-6" />
          </label>
          <Teleport :to="`#${focusButtonId}`">
            <label
              class="fabPetal swap swap-rotate btn btn-secondary btn-circle"
              :style="{ '--fabPetalAngle': focusButtonPetalAngle }">
              <input
                v-model="playing"
                type="checkbox" />
              <PhPause class="swap-on size-6" />
              <PhPlay class="swap-off size-6" />
            </label>
          </Teleport>
          <button
            class="join-item btn btn-ghost"
            :disabled="duration - audio.position[0] < SEEK_STEP"
            @click="onSeek([audio.position[0] + SEEK_STEP])">
            {{ t("actions.forward10s") }}
          </button>
        </div>
        <Menu
          class="justify-center gap-2 @lg:grow @lg:justify-start"
          direction="start"
          dropdownClasses="dropdown-top">
          <MenuItem
            :index="0"
            :label="t('actions.outlines')"
            @click="outlinesDialog?.toggle()">
            <PhListNumbers class="size-6" />
          </MenuItem>
          <MenuItem
            :index="1"
            :label="t('actions.options')"
            @click="optionsDialog?.toggle()">
            <PhSliders class="size-6" />
          </MenuItem>
          <MarkButton
            ref="markButton"
            :index="2"
            :item="audio"
            @refresh="onRefreshMarks" />
          <MenuItem
            :index="3"
            :label="t('actions.addNote')"
            @click="noteDialog?.toggle()">
            <PhNote class="size-6" />
          </MenuItem>
          <MenuItem
            :index="4"
            :label="t('actions.marks')"
            @click="marksDialog?.toggle()">
            <PhBookmarks class="size-6" />
          </MenuItem>
          <MenuItem
            :index="5"
            :label="t('actions.notes')"
            @click="notesDialog?.toggle()">
            <PhNotepad class="size-6" />
          </MenuItem>
          <MenuItem
            :index="6"
            :label="t('actions.goTo')"
            @click="goToDialog?.toggle()">
            <PhTarget class="size-6" />
          </MenuItem>
          <MenuItem
            :index="7"
            :label="t('actions.close')"
            @click="emit('close')">
            <PhX class="size-6" />
          </MenuItem>
        </Menu>
      </div>
      <OutlinesDialog
        :item="audio"
        ref="outlinesDialog"
        @open="(o) => onOpenPosition(o.position as AudioPosition)" />
      <AudioOptionsDialog
        v-model:rate="audio.rate"
        v-model:volume="audio.volume"
        ref="optionsDialog" />
      <NoteDialog
        :item="audio"
        ref="noteDialog"
        @refresh="onRefreshNotes" />
      <MarksDialog
        :item="audio"
        ref="marksDialog"
        @open="(m) => onOpenPosition(m.position as AudioPosition)"
        @refresh="onRefreshMarks" />
      <NotesDialog
        :item="audio"
        ref="notesDialog"
        @open="(n) => onOpenPosition(n.position as AudioPosition)"
        @refresh="onRefreshNotes" />
      <AudioGoToDialog
        :duration="duration"
        :position="audio.position"
        :playing="playing"
        ref="goToDialog"
        @change="onSeek" />
    </template>
    <AssertNotReached
      v-else
      :message="`unknown state ${state}`" />
  </div>
</template>
<script setup lang="ts">
import {
  PhPlay,
  PhTarget,
  PhListNumbers,
  PhBookmarks,
  PhX,
  PhPause,
  PhNote,
  PhSliders,
  PhNotepad,
} from "@phosphor-icons/vue";

import { useDatabase } from "@/database";
import { FORMAT_POSITION } from "@/keys";
import { useLogger } from "@/logging";
import { type Audio, AssetType, newOutlines, type Position, type AudioPosition } from "@/schema";
import { sanitize } from "@/utils";

import { getMetadata } from "./parkhi";

const SEEK_STEP = 10;

const { audio, focus, focusButtonId, focusButtonPetalAngle } = defineProps<{
  audio: Audio;
  focus: boolean;
  focusButtonId: string;
  focusButtonPetalAngle: string;
}>();

const emit = defineEmits<{
  close: [];
  metadata: [name: string | null, authors: string[], cover: Blob | null];
}>();

const t = useTranslate("components.Audio.Player");
const database = useDatabase();
const { debug } = useLogger("audioPlayer");

enum State {
  Opening,
  Opened,
}

const state = ref(State.Opening);
const duration = ref(0);
const playing = ref(false);
const src = ref<string | null>(null);

const outlinesDialog = useTemplateRef("outlinesDialog");
const optionsDialog = useTemplateRef("optionsDialog");
const markButton = useTemplateRef("markButton");
const noteDialog = useTemplateRef("noteDialog");
const marksDialog = useTemplateRef("marksDialog");
const notesDialog = useTemplateRef("notesDialog");
const goToDialog = useTemplateRef("goToDialog");

provide(FORMAT_POSITION, formatPosition);

watch(
  () => audio,
  async (newAudio, oldAudio) => {
    if (oldAudio) await close(oldAudio);
    await open(newAudio);
  },
  { immediate: true },
);

watch(
  () => {
    const source: Partial<Record<keyof Audio, unknown>> = {};
    for (const key of Object.keys(audio) as (keyof Audio)[]) {
      if (key != "position") source[key] = audio[key];
    }
    return source;
  },
  async () => {
    await database.putItem(toRaw(audio));
  },
  { deep: true },
);

async function close(audio: Audio) {
  debug(`closing ${audio.id}`);
  state.value = State.Opening;

  playing.value = false;
  src.value = null;
  URL.revokeObjectURL(src.value!);

  debug("closed");
}

async function open(audio: Audio) {
  debug(`opening ${audio.id}`);
  state.value = State.Opening;

  const content = await database.getItemAsset(audio.bookId, audio.id, AssetType.Content, null);
  if (content == null) throw new Error("unknown content");

  src.value = URL.createObjectURL(content);

  if (audio.openingFirstTime) {
    debug(`fetching metadata`);
    const metadata = await getMetadata(content);
    debug("fetched metadata");

    if (metadata != null) {
      const outlines = newOutlines(audio.id, metadata.outlines);
      await database.putInfo(outlines);

      if (metadata.cover) {
        metadata.cover = await sanitize(metadata.cover);
        await database.putItemAsset(audio.bookId, audio.id, AssetType.Cover, null, metadata.cover);
      }

      if (!audio.userSetName && metadata.name != null) {
        debug(`setting name to ${metadata.name}`);
        audio.name = metadata.name;
      }

      audio.openingFirstTime = false;

      setTimeout(() => emit("metadata", metadata.name, metadata.authors, metadata.cover));
    }
  }

  state.value = State.Opened;
  debug("opened");
}

async function onTick() {
  await database.putItem(toRaw(audio));
}

async function onSeek(position: AudioPosition, play: boolean | null = null) {
  playing.value = play ?? playing.value;
  audio.position = position;
}

async function onRefreshMarks() {
  await markButton.value?.refresh();
  await marksDialog.value?.refresh();
}

async function onOpenPosition(position: AudioPosition) {
  audio.position = position;
}

async function onRefreshNotes() {
  await notesDialog.value?.refresh();
}

function formatPosition(position: Position): string {
  let [delta] = position as AudioPosition;
  const hours = Math.floor(delta / 3600);
  delta = delta % 3600;
  const minutes = Math.floor(delta / 60);
  delta = delta % 60;
  const seconds = Math.floor(delta);

  const hoursStr = hours.toString();
  const minsStr = minutes.toString().padStart(2, "0");
  const secsStr = seconds.toString().padStart(2, "0");

  return `${hoursStr}:${minsStr}:${secsStr}`;
}
</script>
