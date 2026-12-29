import { defineConfig } from "oxfmt";

export default defineConfig({
  bracketSameLine: true,
  objectWrap: "collapse",
  singleAttributePerLine: true,
  sortImports: true,
  sortPackageJson: { sortScripts: true },
  sortTailwindcss: true,
});
