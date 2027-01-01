<template>
  <div class="flex flex-col gap-4 p-4">
    <template v-if="state == State.Opening">
      <BookOpening class="grow" />
    </template>
    <template v-else-if="state == State.NotFound">
      <BookNotFound class="grow" />
    </template>
    <template v-else-if="state == State.Opened">
      <header class="flex flex-row items-center gap-2">
        <BackButton ref="backButton" />
        <TitleBar
          class="grow"
          :title="book!.name" />
        <button
          class="btn btn-primary"
          :disabled="name.length == 0 || items.length == 0 || saving"
          @click="onSaveClick">
          <span
            v-show="saving"
            class="loading loading-spinner"></span>
          <PhCheck
            v-show="!saving"
            class="size-4" />
        </button>
      </header>
      <main class="flex w-full max-w-[64rem] flex-col gap-4 self-center">
        <fieldset class="fieldset">
          <legend class="fieldset-legend">{{ t("general.title") }}</legend>
          <label
            class="fieldset-label"
            for="name">
            {{ t("general.fields.name.label") }}
          </label>
          <input
            v-model.trim="name"
            :class="{ 'input-error': name.length == 0 }"
            class="input w-full"
            id="name"
            :placeholder="t('general.fields.name.placeholder')"
            type="text" />
          <label
            class="fieldset-label"
            for="authors">
            {{ t("general.fields.authors.label") }}
          </label>
          <input
            v-model.trim="authors"
            class="input w-full"
            id="authors"
            :placeholder="t('general.fields.authors.placeholder')"
            type="text" />
          <label
            class="fieldset-label"
            for="tags">
            {{ t("general.fields.tags.label") }}
          </label>
          <input
            v-model.trim="tags"
            class="input w-full"
            id="tags"
            :placeholder="t('general.fields.tags.placeholder')"
            type="text" />
          <label
            class="fieldset-label"
            for="cover">
            {{ t("general.fields.cover.label") }}
          </label>
          <img
            v-if="coverUrl"
            :alt="t('general.fields.cover.alt')"
            class="m-auto h-32 object-scale-down"
            ref="img"
            :src="coverUrl" />
          <p v-else>
            {{ t("general.fields.cover.fallback") }}
          </p>
          <div class="flex w-full flex-row gap-2">
            <input
              accept="image/png"
              class="file-input join-item"
              id="cover"
              ref="fileInput"
              type="file"
              @change="onCoverChange" />
            <button
              class="btn"
              :disabled="cover == null"
              @click="onClearClick">
              {{ t("general.fields.cover.actions.clear") }}
            </button>
          </div>
          <p>
            {{ t("general.fields.cover.hint") }}
          </p>
        </fieldset>
        <fieldset class="fieldset">
          <legend class="fieldset-legend">
            {{ t("items.title") }}
          </legend>
          <ol
            v-auto-animate
            class="list">
            <EditItemRow
              v-for="(item, i) of items"
              :key="item.id"
              :item="item"
              :length="items.length"
              :position="i"
              @change="(name) => onItemChange(item, name)"
              @move="(src, dst) => onItemMove(item, src, dst)"
              @remove="onItemRemove(item)" />
          </ol>
          <button
            class="btn"
            @click="onAddClick">
            {{ t("items.actions.add") }}
          </button>
        </fieldset>
      </main>
      <FilesDialog ref="filesDialog" />
      <MessageDialog ref="messageDialog" />
    </template>
    <AssertNotReached
      v-else
      :message="`unknown state ${state}`" />
  </div>
</template>
<script setup lang="ts">
import { PhCheck } from "@phosphor-icons/vue";

import { ButtonType } from "@/components/MessageDialog.vue";
import { useDatabase } from "@/database";
import { useLogger } from "@/logging";
import { ITEM_TYPES_MAP, type Item, newItem, AssetType, type Book } from "@/schema";
import { title, sanitize } from "@/utils";

const t = useTranslate("pages.id.edit");
const route = useRoute();
const database = useDatabase();
const { error } = useLogger("edit");

let originalItems: Item[] = [];
const newItemContent = new Map<string, Blob>();

enum State {
  Opening,
  NotFound,
  Opened,
}

const state = ref(State.Opening);
const saving = ref(false);
const book = shallowRef<Book | null>(null);
const name = ref("");
const items = ref<Item[]>([]);
const authors = ref("");
const tags = ref("");
const cover = shallowRef<Blob | null>(null);

const backButton = useTemplateRef("backButton");
const fileInput = useTemplateRef("fileInput");
const filesDialog = useTemplateRef("filesDialog");
const messageDialog = useTemplateRef("messageDialog");

const coverUrl = computed<string | null>((oldCoverUrl) => {
  if (oldCoverUrl) URL.revokeObjectURL(oldCoverUrl);
  if (cover.value) return URL.createObjectURL(cover.value);
  return null;
});

onMounted(async () => {
  book.value = await database.getBook(route.params.id as string);
  if (book.value == null) {
    error(`book ${route.params.id} not found`);
    state.value = State.NotFound;
    return;
  }

  originalItems = await database.getItems(book.value.id, "", 0, Number.MAX_SAFE_INTEGER);
  items.value = [...originalItems];

  name.value = book.value.name;
  authors.value = book.value.authors.join(t("common.separators.spacedComma"));
  tags.value = Array.from(book.value.tags).join(t("common.separators.spacedComma"));
  cover.value = await database.getBookAsset(book.value.id, AssetType.Cover);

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

async function onSaveClick() {
  if (book.value == null) throw new Error("book is null");
  saving.value = true;

  book.value.userSetName = book.value.name != name.value;
  book.value.name = name.value;

  const newAuthors = authors.value
    .split(t("common.separators.comma"))
    .map((author) => author.trim())
    .filter((author) => author.length != 0);

  book.value.userSetAuthors =
    book.value.authors.join(t("common.separators.spacedComma")) !=
    newAuthors.join(t("common.separators.spacedComma"));
  book.value.authors = newAuthors;

  book.value.tags = new Set(
    tags.value
      .split(t("common.separators.comma"))
      .map((tag) => tag.trim())
      .filter((tag) => tag.length != 0),
  );
  await database.putBook(toRaw(book.value));

  if (cover.value) {
    const asset = await sanitize(cover.value);
    await database.putBookAsset(book.value.id, AssetType.Cover, asset);
  } else {
    await database.delBookAsset(book.value.id, AssetType.Cover);
  }

  const itemIds = new Set();
  for (let i = 0; i < items.value.length; i++) {
    const item = toRaw(items.value[i]!);
    item.ordinal = i;
    itemIds.add(item.id);
    await database.putItem(item);
    if (newItemContent.has(item.id))
      await database.putItemAsset(
        book.value.id,
        item.id,
        AssetType.Content,
        null,
        newItemContent.get(item.id)!,
      );
  }

  for (const item of originalItems) {
    if (!itemIds.has(item.id)) await database.delItem(item);
  }

  saving.value = false;
  await backButton.value?.back();
}

function onCoverChange() {
  cover.value = fileInput.value?.files?.[0] ?? null;
}

function onClearClick() {
  fileInput.value!.value = "";
  cover.value = null;
}

function onItemChange(item: Item, name: string) {
  item.name = name;
  item.userSetName = true;
}

function onItemMove(item: Item, src: number, dst: number) {
  const [element] = items.value.splice(src, 1);
  items.value.splice(dst, 0, element!);
}

async function onItemRemove(item: Item) {
  if (messageDialog.value == null) return;

  const result = await messageDialog.value.show(
    t("dialogs.removeItem.title"),
    t("dialogs.removeItem.message", { name: item.name }),
    [
      { action: "cancel", label: t("dialogs.removeItem.actions.cancel"), type: ButtonType.Normal },
      {
        action: "remove",
        label: t("dialogs.removeItem.actions.confirm"),
        type: ButtonType.Destructive,
      },
    ],
  );
  if (result != "remove") return;

  const idx = items.value.indexOf(item);
  items.value.splice(idx, 1);
  newItemContent.delete(item.id);
}

async function onAddClick() {
  if (book.value == null) throw new Error("book is null");
  if (filesDialog.value == null) return;

  const files = await filesDialog.value.choose(Array.from(ITEM_TYPES_MAP.keys()), true);
  if (files == null || files.length == 0) return;

  for (const file of files) {
    const name = title(file.name);
    const item = newItem(book.value.id, name, ITEM_TYPES_MAP.get(file.type)!);
    items.value.push(item);
    newItemContent.set(item.id, file);
  }
}
</script>
