import type { InjectionKey, Ref } from "vue";

import type { Position, Settings } from "@/schema";

export const INITIAL_HISTORY_LENGTH = Symbol() as InjectionKey<number>;

export const SETTINGS = Symbol() as InjectionKey<Ref<Settings>>;

export type FormatFn = (position: Position) => string;

export const FORMAT_POSITION = Symbol() as InjectionKey<FormatFn>;

export interface MenuContext {
  dropdownId: string;
  mounted: () => void;
  unmounted: () => void;
  isRowNode: (index: number) => boolean;
}

export const MENU_CONTEXT = Symbol() as InjectionKey<MenuContext>;
