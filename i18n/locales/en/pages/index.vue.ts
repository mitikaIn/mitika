export default {
  title: "Home",
  search: { placeholder: "Name, authors, tags…" },
  actions: {
    addBook: "Add book",
    options: "Options",
    settings: "Settings",
    logs: "Logs",
    help: "Help",
  },
  empty: {
    title: "No books",
    description: "Add a book to get started.",
    noMatches: "Try broadening your search query or adjusting the filters.",
  },
  dialogs: {
    removeBook: {
      title: "Remove book?",
      message:
        'Removing "{name}" will remove all of its files, bookmarks, notes, and related data.',
      actions: { cancel: "Cancel", remove: "Remove" },
    },
  },
};
