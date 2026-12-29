export default {
  fields: { name: { placeholder: "Note name" }, description: { placeholder: "Note description" } },
  prompts: { remove: { title: 'Remove note "{name}"?' } },
  actions: { open: "Open", edit: "Edit", remove: "Remove" },
};
