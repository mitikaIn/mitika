<template>
  <div class="flex flex-col gap-4 p-4">
    <header class="flex flex-col items-center gap-2 min-[64rem]:flex-row">
      <Search
        v-model="filter.query"
        class="w-full max-w-[32rem]"
        :loading="loading"
        :placeholder="t('search.placeholder')" />
      <Menu class="grow justify-center gap-2 lg:justify-end">
        <MenuItem
          :index="0"
          :label="t('actions.addBook')"
          @click="onAddClick">
          <PhFolderPlus class="size-6" />
        </MenuItem>
        <MenuItem
          :index="1"
          :label="t('actions.options')"
          @click="optionsDialog?.toggle()">
          <PhSliders class="size-6" />
        </MenuItem>
        <MenuItem
          :index="2"
          :label="t('actions.settings')"
          @click="navigateTo('/settings')">
          <PhGear class="size-6" />
        </MenuItem>
        <MenuItem
          :index="3"
          :label="t('actions.logs')"
          @click="logsDialog?.toggle()">
          <PhPulse class="size-6" />
        </MenuItem>
        <MenuItem
          :index="4"
          :label="t('actions.help')"
          @click="navigateTo('/help')">
          <PhQuestion class="size-6" />
        </MenuItem>
      </Menu>
    </header>
    <main class="flex grow flex-col gap-4">
      <ol
        v-auto-animate
        class="peer grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-4">
        <component
          v-for="book in books"
          :book="book"
          :is="BookItem"
          :key="book.id"
          @open="onOpen(book)"
          @edit="onEdit(book)"
          @remove="onRemove(book)" />
      </ol>
      <Placeholder
        class="hidden grow peer-empty:flex"
        :description="placeholder.description"
        :title="placeholder.title">
        <PhBooks class="size-24" />
        <template #extra>
          <button
            class="btn btn-primary"
            @click="onAddClick">
            {{ t("actions.addBook") }}
          </button>
        </template>
      </Placeholder>
      <Paginator
        v-model="offset"
        :length="length"
        :limit="LIMIT" />
    </main>
    <FilesDialog ref="filesDialog" />
    <OptionsDialog
      ref="optionsDialog"
      v-model:layout="settings.home.layout"
      v-model:sort="settings.home.sort"
      v-model:tags="filter.tags"
      :allTags="allTags" />
    <LogsDialog ref="logsDialog" />
    <MessageDialog ref="messageDialog" />
  </div>
</template>
<script setup lang="ts">
import { PhFolderPlus, PhBooks, PhSliders, PhGear, PhPulse, PhQuestion } from "@phosphor-icons/vue";

import BookCard from "@/components/BookCard.vue";
import BookRow from "@/components/BookRow.vue";
import { ButtonType } from "@/components/MessageDialog.vue";
import { useDatabase } from "@/database";
import { SETTINGS } from "@/keys";
import { ITEM_TYPES_MAP, type Book, newBook, newItem, AssetType } from "@/schema";
import { Layout } from "@/schema/settings";
import { title } from "@/utils";

const t = useTranslate("pages.index");
const database = useDatabase();
const settings = inject(SETTINGS)!;

const LIMIT = 100;

const filter = ref({ query: "", tags: new Set<string>() });
const allTags: Ref<Set<string>> = ref(new Set());
const offset = ref(0);

const {
  loading,
  length,
  data: books,
  refresh,
} = usePaginator("home", filter, offset, LIMIT, fetchBooksLength, fetchBooks, postRefresh);

const filesDialog = useTemplateRef("filesDialog");
const optionsDialog = useTemplateRef("optionsDialog");
const logsDialog = useTemplateRef("logsDialog");
const messageDialog = useTemplateRef("messageDialog");

const BookItem = computed(() => {
  const layout = settings.value.home.layout;
  if (layout == Layout.Card) return BookCard;
  else if (layout == Layout.Row) return BookRow;
  else throw new Error(`unknown layout ${layout}`);
});

const placeholder = computed(() => {
  if (length.value != 0) return { title: "", description: "" };

  const filtered =
    filter.value.query.length != 0 ||
    (filter.value.tags.size != 0 && filter.value.tags.size != allTags.value.size);

  const title = t("empty.title");
  const description = filtered ? t("empty.noMatches") : t("empty.description");

  return { title, description };
});

watch(
  () => settings.value.home.sort,
  () => refresh(false),
);

onMounted(async () => {
  allTags.value = await database.getBookTags();

  useSeoMeta({ title: t("title") });
});

async function onAddClick() {
  if (filesDialog.value == null) return;

  const files = await filesDialog.value.choose(Array.from(ITEM_TYPES_MAP.keys()), true);
  if (files == null || files.length == 0) return;

  let name = "";
  if (files[0]) name = title(files[0].name);

  const book = newBook(name);
  await database.putBook(book);

  for (const file of files) {
    const name = title(file.name);
    const item = newItem(book.id, name, ITEM_TYPES_MAP.get(file.type)!);
    await database.putItem(item);
    await database.putItemAsset(item.bookId, item.id, AssetType.Content, null, file);
  }

  await refresh(true);
}

async function onOpen(book: Book) {
  await navigateTo(`/${book.id}`);
}

async function onEdit(book: Book) {
  await navigateTo(`/${book.id}/edit`);
}

async function onRemove(book: Book) {
  if (messageDialog.value == null) return;

  const result = await messageDialog.value.show(
    t("dialogs.removeBook.title"),
    t("dialogs.removeBook.message", { name: book.name }),
    [
      { action: "cancel", label: t("dialogs.removeBook.actions.cancel"), type: ButtonType.Normal },
      {
        action: "remove",
        label: t("dialogs.removeBook.actions.remove"),
        type: ButtonType.Destructive,
      },
    ],
  );
  if (result != "remove") return;

  await database.delBook(toRaw(book));

  allTags.value = await database.getBookTags();
  await refresh(true);
}

async function fetchBooksLength(filter: { query: string; tags: Set<string> }) {
  return await database.getBooksLength(filter.query, filter.tags);
}

async function fetchBooks(
  filter: { query: string; tags: Set<string> },
  offset: number,
  limit: number,
) {
  return await database.getBooks(
    filter.query,
    filter.tags,
    settings.value.home.sort,
    offset,
    limit,
  );
}
function postRefresh() {
  setTimeout(() => {
    document.documentElement.scrollTop = 0;
  });
}
</script>
