import type { Quad } from "mupdf";

import type { Outline, PdfPage, PdfPosition } from "@/schema";

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Font {
  name: string;
  family: "serif" | "sans-serif" | "monospace";
  weight: "normal" | "bold";
  style: "normal" | "italic";
  size: number;
}

export interface ImageBlock {
  image: ImageBitmap;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Metadata {
  name: string | null;
  authors: string[];
  cover: Blob;
  outlines: Outline[];
  pages: PdfPage[];
}

export type Node =
  | { type: "image"; bbox: Box }
  | { type: "text"; bbox: Box; font: Font; text: string; transform: string }
  | { type: "internalLink"; bbox: Box; position: PdfPosition }
  | { type: "externalLink"; bbox: Box; uri: string };

export interface SearchLineResult {
  index: number;
  x: number;
  y: number;
  splits: string[];
}

export type Request =
  | { type: "open"; blob: Blob }
  | { type: "authenticate"; password: string }
  | { type: "getMetadata" }
  | { type: "getPreview"; index: number; size: number }
  | { type: "getImage"; index: number; scale: number }
  | { type: "getNodes"; index: number }
  | { type: "searchLines"; index: number; query: string }
  | { type: "search"; index: number; query: string };

export type Response =
  | { type: "ready" }
  | { type: "open" }
  | { type: "authenticate"; opened: boolean }
  | { type: "getMetadata"; metadata: Metadata }
  | { type: "getPreview"; index: number; preview: Blob }
  | { type: "getImage"; index: number; image: ImageBitmap }
  | { type: "getNodes"; index: number; nodes: Node[] }
  | { type: "searchLines"; index: number; results: SearchLineResult[] }
  | { type: "search"; index: number; results: Quad[][] };
