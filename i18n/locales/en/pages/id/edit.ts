export default {
  titleWithAuthors: "Edit {name} by {authors}",
  titleWithoutAuthors: "Edit {name}",
  actions: { save: "Save" },
  general: {
    title: "General",
    fields: {
      name: { label: "Name", placeholder: "Book name" },
      authors: { label: "Authors", placeholder: "Comma-separated authors" },
      tags: { label: "Tags", placeholder: "Comma-separated tags" },
      cover: {
        label: "Cover",
        alt: "Book cover",
        fallback: "No cover stored.",
        hint: "If you clear the current cover, a new one will be extracted from the book's items when opened.",
        actions: { clear: "Clear" },
      },
    },
  },
  items: { title: "Items", actions: { add: "Add item" } },
  dialogs: {
    removeItem: {
      title: "Remove item?",
      message: 'Removing "{name}" clears its bookmarks, notes, and related data.',
      actions: { cancel: "Cancel", confirm: "Remove" },
    },
  },
};
