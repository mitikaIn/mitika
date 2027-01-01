import { defineConfig } from "oxfmt";

export default defineConfig({
  bracketSameLine: true,
  htmlWhitespaceSensitivity: "ignore",
  objectWrap: "collapse",
  singleAttributePerLine: true,
  sortImports: true,
  sortPackageJson: { sortScripts: true },
  sortTailwindcss: true,
});
