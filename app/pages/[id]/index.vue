<template>
  <div class="@container relative flex flex-col gap-4 p-4">
    <template v-if="state == State.Opening">
      <BookOpening class="grow" />
    </template>
    <template v-else-if="state == State.NotFound">
      <BookNotFound class="grow" />
    </template>
    <template v-else-if="state == State.Opened">
      <header
        v-show="!book!.focus"
        class="flex flex-row gap-2">
        <Menu
          class="grow justify-center gap-2 @lg:justify-start"
          direction="start">
          <MenuItem
            :index="0"
            :label="t('actions.items')"
            @click="itemsDialog?.toggle()">
            <PhFolderOpen class="size-6" />
          </MenuItem>
          <MenuItem
            :index="1"
            :label="t('actions.focus')"
            @click="onFocusClick">
            <PhLightning class="size-6" />
          </MenuItem>
          <MenuItem
            :index="2"
            :label="t('actions.edit')"
            @click="navigateTo(`/${book!.id}/edit`)">
            <PhPencilSimple class="size-6" />
          </MenuItem>
          <MenuItem
            :index="3"
            :label="t('actions.home')"
            @click="navigateTo('/')">
            <PhHouse class="size-6" />
          </MenuItem>
          <MenuItem
            :index="4"
            :label="t('actions.settings')"
            @click="navigateTo('/settings')">
            <PhGear class="size-6" />
          </MenuItem>
          <MenuItem
            :index="5"
            :label="t('actions.logs')"
            @click="logsDialog?.toggle()">
            <PhPulse class="size-6" />
          </MenuItem>
          <MenuItem
            :index="6"
            :label="t('actions.help')"
            @click="navigateTo('/help')">
            <PhQuestion class="size-6" />
          </MenuItem>
        </Menu>
      </header>
      <main
        v-auto-animate
        class="flex grow flex-col gap-4">
        <div
          v-show="audio && !pdf"
          class="flex grow place-content-center place-items-center">
          <img
            v-if="coverUrl"
            alt=""
            class="object-scale-down"
            :src="coverUrl" />
          <PhImage
            v-else
            class="size-24" />
        </div>
        <PdfViewer
          v-if="pdf"
          class="grow"
          :focus="book!.focus"
          :focusButtonId="focusButtonId"
          :focusButtonPetalAngle="'90deg'"
          :pdf="pdf"
          @close="onCloseItem(pdf)"
          @metadata="onMetadata" />
        <AudioPlayer
          v-if="audio"
          v-show="!book!.focus"
          :audio="audio"
          :focus="book!.focus"
          :focusButtonId="focusButtonId"
          :focusButtonPetalAngle="'0deg'"
          @close="onCloseItem(audio)"
          @metadata="onMetadata" />
        <Placeholder
          v-show="openItemIds.size == 0"
          class="grow"
          :description="t('empty.description')"
          :title="t('empty.title')">
          <PhPark class="size-24" />
          <template #extra>
            <button
              class="btn btn-primary"
              @click="itemsDialog?.toggle()">
              {{ t("actions.openItem") }}
            </button>
          </template>
        </Placeholder>
      </main>
      <FocusButton
        v-show="book!.focus"
        :id="focusButtonId"
        @click="onFocusClick" />
      <ItemsDialog
        ref="itemsDialog"
        :book="book!"
        :items="items"
        :openItemIds="openItemIds"
        @close="onCloseItem"
        @open="onOpenItem" />
      <LogsDialog ref="logsDialog" />
    </template>
    <AssertNotReached
      v-else
      :message="`unknown state ${state}`" />
  </div>
</template>
<script setup lang="ts">
import {
  PhPark,
  PhImage,
  PhHouse,
  PhGear,
  PhPulse,
  PhQuestion,
  PhFolderOpen,
  PhLightning,
  PhPencilSimple,
} from "@phosphor-icons/vue";

import { useDatabase } from "@/database";
import { useLogger } from "@/logging";
import { ItemType, type Book, type Item, type Audio, type Pdf, AssetType } from "@/schema";

const t = useTranslate("pages.id.index");
const focusButtonId = useId();
const route = useRoute();
const database = useDatabase();
const { f, debug, error } = useLogger("open");

enum State {
  Opening,
  NotFound,
  Opened,
}

const state = ref(State.Opening);
const book = ref<Book | null>(null);
const audio = ref<Audio | null>(null);
const pdf = ref<Pdf | null>(null);
const cover = shallowRef<Blob | null>(null);
const items = ref<Item[]>([]);

const logsDialog = useTemplateRef("logsDialog");
const itemsDialog = useTemplateRef("itemsDialog");

const coverUrl = computed<string | null>((oldCoverUrl) => {
  if (oldCoverUrl) URL.revokeObjectURL(oldCoverUrl);
  if (cover.value) return URL.createObjectURL(cover.value);
  return null;
});

const openItemIds = computed<Set<string>>(() => {
  const ids = new Set<string>();
  if (audio.value) ids.add(audio.value.id);
  if (pdf.value) ids.add(pdf.value.id);
  return ids;
});

watch(
  book,
  async () => {
    await database.putBook(toRaw(book.value!));
  },
  { deep: true },
);

onMounted(async () => {
  book.value = await database.getBook(route.params.id as string);
  if (book.value == null) {
    error(`book ${route.params.id} not found`);
    state.value = State.NotFound;
    return;
  }

  items.value = await database.getItems(book.value.id, "", 0, Number.MAX_SAFE_INTEGER);

  if (book.value.openingFirstTime) {
    const firstAudio = items.value.find((item) => item.type == ItemType.Audio);
    if (firstAudio) book.value.lastAudioId = firstAudio.id;

    const firstPdf = items.value.find((item) => item.type == ItemType.Pdf);
    if (firstPdf) book.value.lastPdfId = firstPdf.id;

    book.value.openingFirstTime = false;
  }

  if (book.value.lastAudioId) {
    const item = items.value.find((item) => book.value!.lastAudioId == item.id);
    if (item == undefined) throw new Error(`unknown lastAudioId ${book.value.lastAudioId}`);
    audio.value = item as Audio;
  }

  if (book.value.lastPdfId) {
    const item = items.value.find((item) => book.value!.lastPdfId == item.id);
    if (item == undefined) throw new Error(`unknown lastPdfId ${book.value.lastPdfId}`);
    pdf.value = item as Pdf;
  }

  book.value.lastActivity = new Date();

  cover.value = await database.getBookAsset(book.value.id, AssetType.Cover);
  if (!cover.value) {
    for (const item of items.value) {
      const itemCover = await database.getItemAsset(book.value.id, item.id, AssetType.Cover, null);
      if (itemCover) {
        await database.putBookAsset(book.value.id, AssetType.Cover, itemCover);
        cover.value = itemCover;
        break;
      }
    }
  }

  useSeoMeta({
    title:
      book.value.authors.length == 0
        ? t("titleWithoutAuthors", { name: book.value.name })
        : t("titleWithAuthors", {
            name: book.value.name,
            authors: book.value.authors.join("common.separators.spacedComma"),
          }),
  });

  state.value = State.Opened;
});

onUnmounted(async () => {
  if (coverUrl.value) URL.revokeObjectURL(coverUrl.value);
});

async function onMetadata(name: string | null, authors: string[], itemCover: Blob | null) {
  if (book.value == null) throw new Error("book is null");

  if (!book.value.userSetName && name != null) {
    debug(`setting name to ${name}`);
    book.value.name = name;
    // We should not keep changing the book's name on every item's first open.
    book.value.userSetName = true;
  }

  if (!book.value.userSetAuthors) {
    debug(f`updating authors with ${authors}`);
    const existingAuthors = new Set(book.value.authors);
    for (const author of authors) {
      if (existingAuthors.has(author)) continue;
      book.value.authors.push(author);
      existingAuthors.add(author);
    }
  }

  if (itemCover != null && cover.value == null) {
    debug("setting cover");
    await database.putBookAsset(book.value.id, AssetType.Cover, itemCover);
    cover.value = itemCover;
  }

  useSeoMeta({
    title:
      book.value.authors.length == 0
        ? t("titleWithoutAuthors", { name: book.value.name })
        : t("titleWithAuthors", {
            name: book.value.name,
            authors: book.value.authors.join("common.separators.spacedComma"),
          }),
  });
}

function onFocusClick() {
  if (book.value == null) throw new Error("book is null");

  const newFocus = !book.value.focus;
  debug(`changing focus to ${newFocus}`);
  book.value.focus = newFocus;
}

async function onCloseItem(item: Item) {
  if (book.value == null) throw new Error("book is null");

  if (item.type == ItemType.Audio) {
    book.value.lastAudioId = null;
    audio.value = null;
  } else if (item.type == ItemType.Pdf) {
    book.value.lastPdfId = null;
    pdf.value = null;
  } else {
    throw new Error(`unknown item type ${(item as any).type}`);
  }

  book.value.lastActivity = new Date();
}

async function onOpenItem(item: Item) {
  if (book.value == null) throw new Error("book is null");

  if (item.type == ItemType.Audio) {
    book.value.lastAudioId = item.id;
    audio.value = item;
  } else if (item.type == ItemType.Pdf) {
    book.value.lastPdfId = item.id;
    pdf.value = item;
  } else {
    throw new Error(`unknown item type ${(item as any).type}`);
  }

  book.value.lastActivity = new Date();
}
</script>
