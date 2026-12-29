export enum PdfLayout {
  Single = "single",
  DualStart = "dualStart",
  DualEnd = "dualEnd",
  FreeFlow = "freeFlow",
}

export enum PdfInteractionMode {
  Navigate = "navigate",
  Select = "select",
}

export interface PdfInteraction {
  mode: PdfInteractionMode;
  text: boolean;
  internalLinks: boolean;
  externalLinks: boolean;
}

export enum PdfResizePolicy {
  None = "none",
  FitWidth = "fitWidth",
  FitHeight = "fitHeight",
  FitPage = "fitPage",
}

export enum PdfColorScheme {
  Original = "original",
  Invert = "invert",
  Theme = "theme",
  Sepia = "sepia",
  SolarizedDark = "solarizedDark",
  SolarizedLight = "solarizedLight",
}

export interface Rgb {
  red: number;
  green: number;
  blue: number;
}

export interface Palette {
  foreground: Rgb;
  background: Rgb;
}

const ORIGINAL: Palette = {
  foreground: { red: 0, green: 0, blue: 0 },
  background: { red: 255, green: 255, blue: 255 },
};

const INVERT: Palette = {
  foreground: { red: 255, green: 255, blue: 255 },
  background: { red: 0, green: 0, blue: 0 },
};

const SEPIA: Palette = {
  foreground: { red: 91, green: 70, blue: 54 },
  background: { red: 244, green: 236, blue: 216 },
};

const SOLARIZED_DARK: Palette = {
  foreground: { red: 131, green: 148, blue: 150 },
  background: { red: 0, green: 43, blue: 54 },
};

const SOLARIZED_LIGHT: Palette = {
  foreground: { red: 101, green: 123, blue: 131 },
  background: { red: 253, green: 246, blue: 227 },
};

export function palette(colorScheme: PdfColorScheme): Palette {
  if (colorScheme == PdfColorScheme.Original) return ORIGINAL;
  else if (colorScheme == PdfColorScheme.Invert) return INVERT;
  else if (colorScheme == PdfColorScheme.Sepia) return SEPIA;
  else if (colorScheme == PdfColorScheme.SolarizedDark) return SOLARIZED_DARK;
  else if (colorScheme == PdfColorScheme.SolarizedLight) return SOLARIZED_LIGHT;
  else throw new Error(`unknown color scheme ${colorScheme}`);
}
