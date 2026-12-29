export default {
  title: "Add note",
  fields: { name: { placeholder: "Note name" }, description: { placeholder: "Note description" } },
  defaults: { name: "At {position}", description: "{name} says…" },
  actions: { add: "Add" },
};
