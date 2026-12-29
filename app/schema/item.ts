import { id } from "./id";
import {
  PdfColorScheme,
  type PdfInteraction,
  PdfInteractionMode,
  PdfLayout,
  PdfResizePolicy,
} from "./pdf";

export enum ItemType {
  Audio = "audio",
  Pdf = "pdf",
}

interface ItemBase {
  id: string;
  bookId: string;
  name: string;
  ordinal: number;
  openingFirstTime: boolean;
  userSetName: boolean;
}

export type AudioPosition = [seconds: number];

export function collateAudioPosition(
  a: AudioPosition,
  b: AudioPosition,
  _deep: boolean,
): -1 | 0 | 1 {
  if (a[0] < b[0]) return -1;
  else if (a[0] > b[0]) return 1;
  else return 0;
}

export function hashAudioPosition(position: AudioPosition, _deep: boolean): string {
  return position[0].toString();
}

export interface Audio extends ItemBase {
  type: ItemType.Audio;
  position: AudioPosition;
  volume: number;
  rate: number;
}

function newAudio(bookId: string, name: string): Audio {
  return {
    id: id(),
    type: ItemType.Audio,
    bookId,
    ordinal: 0,
    name,
    openingFirstTime: true,
    userSetName: false,
    position: [0],
    volume: 1,
    rate: 1,
  };
}

export type PdfPosition = [index: number, x: number, y: number];

export function collatePdfPosition(a: PdfPosition, b: PdfPosition, deep: boolean): -1 | 0 | 1 {
  let cmp: -1 | 0 | 1;

  if (a[0] < b[0]) cmp = -1;
  else if (a[0] > b[0]) cmp = 1;
  else cmp = 0;
  if (cmp != 0) return cmp;

  if (!deep) return cmp;

  if (a[1] < b[1]) cmp = -1;
  else if (a[1] > b[1]) cmp = 1;
  else cmp = 0;
  if (cmp != 0) return cmp;

  if (a[2] < b[2]) cmp = -1;
  else if (a[2] > b[2]) cmp = 1;
  else cmp = 0;
  return cmp;
}

export function hashPdfPosition(position: PdfPosition, deep: boolean): string {
  if (deep) return position.join(",");
  return position[0].toString();
}

export interface Pdf extends ItemBase {
  type: ItemType.Pdf;
  position: PdfPosition;
  scale: number;
  layout: PdfLayout;
  resizePolicy: PdfResizePolicy;
  interaction: PdfInteraction;
  colorScheme: PdfColorScheme;
  rotation: number;
  flip: boolean;
}

function newPdf(bookId: string, name: string): Pdf {
  return {
    id: id(),
    type: ItemType.Pdf,
    bookId,
    ordinal: 0,
    name,
    openingFirstTime: true,
    userSetName: false,
    position: [0, 0, 0],
    scale: 1,
    layout: PdfLayout.FreeFlow,
    resizePolicy: PdfResizePolicy.FitPage,
    interaction: {
      mode: PdfInteractionMode.Select,
      text: true,
      internalLinks: true,
      externalLinks: true,
    },
    rotation: 0,
    flip: false,
    colorScheme: PdfColorScheme.Original,
  };
}

export type Position = AudioPosition | PdfPosition;

export function collatePosition(
  type: ItemType,
  a: Position,
  b: Position,
  deep: boolean,
): -1 | 0 | 1 {
  if (type == ItemType.Audio) {
    a = a as AudioPosition;
    b = b as AudioPosition;
    return collateAudioPosition(a, b, deep);
  } else if (type == ItemType.Pdf) {
    a = a as PdfPosition;
    b = b as PdfPosition;
    return collatePdfPosition(a, b, deep);
  } else {
    throw new Error(`unknown type ${type}`);
  }
}

export function hashPosition(type: ItemType, position: Position, deep: boolean): string {
  if (type == ItemType.Audio) return hashAudioPosition(position as AudioPosition, deep);
  else if (type == ItemType.Pdf) return hashPdfPosition(position as PdfPosition, deep);
  else throw new Error(`unknown type ${type}`);
}

export type Item = Audio | Pdf;

export const ITEM_TYPES_MAP: Map<string, ItemType> = new Map([
  ["application/epub+zip", ItemType.Pdf],
  ["application/pdf", ItemType.Pdf],
  ["audio/mp4", ItemType.Audio],
  ["audio/mpeg", ItemType.Audio],
  ["video/mp4", ItemType.Audio],
]);

export function newItem(bookId: string, name: string, type: ItemType): Item {
  if (type == ItemType.Audio) return newAudio(bookId, name);
  else if (type == ItemType.Pdf) return newPdf(bookId, name);
  else throw new Error(`unknown file type ${type}`);
}
