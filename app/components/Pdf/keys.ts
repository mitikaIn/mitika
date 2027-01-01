import type { InjectionKey, Ref } from "vue";

import type { AnnotationTool } from "./common";

export interface AnnotationOptions {
  id: string;
  bookId: string;
  on: boolean;
  color: string;
  tool: AnnotationTool;
  size: number;
  opacity: number;
}

export const ANNOTATION_OPTIONS = Symbol() as InjectionKey<Ref<AnnotationOptions>>;
