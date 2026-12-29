import { type Position } from "./item";

export enum InfoType {
  Outlines = "outlines",
  PdfPages = "pdfPages",
}

interface InfoBase {
  itemId: string;
}

export interface Outline {
  name: string;
  position: Position;
  children: Outline[];
}

export interface Outlines extends InfoBase {
  type: InfoType.Outlines;
  content: Outline[];
}

export function newOutlines(itemId: string, content: Outline[]): Outlines {
  return { itemId, type: InfoType.Outlines, content };
}

export interface PdfPage {
  index: number;
  name: string;
  width: number;
  height: number;
}

export interface PdfPages extends InfoBase {
  type: InfoType.PdfPages;
  content: PdfPage[];
}

export function newPdfPages(itemId: string, content: PdfPage[]): PdfPages {
  return { itemId, type: InfoType.PdfPages, content };
}

export type Info = Outlines | PdfPages;
