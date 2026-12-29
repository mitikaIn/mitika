import { id } from "./id";
import { type PdfPosition, type Position } from "./item";

export enum ObjectType {
  Mark = "mark",
  Note = "note",
  PdfAnnotation = "pdfAnnotation",
}

interface ObjectBase {
  id: string;
  itemId: string;
  position: Position;
}

export interface Mark extends ObjectBase {
  type: ObjectType.Mark;
  name: string;
}

export function newMark(itemId: string, position: Position, name: string): Mark {
  return { id: id(), itemId, position, type: ObjectType.Mark, name };
}

export interface Note extends ObjectBase {
  type: ObjectType.Note;
  name: string;
  description: string;
}

export function newNote(
  itemId: string,
  position: Position,
  name: string,
  description: string,
): Note {
  return { id: id(), itemId, position, type: ObjectType.Note, name, description };
}

export interface PdfAnnotation extends ObjectBase {
  position: PdfPosition;
  type: ObjectType.PdfAnnotation;
  name: string;
  width: number;
  height: number;
}

export function newPdfAnnotation(
  itemId: string,
  position: PdfPosition,
  name: string,
  width: number,
  height: number,
): PdfAnnotation {
  return { id: id(), itemId, position, type: ObjectType.PdfAnnotation, name, width, height };
}

export type Object = Mark | Note | PdfAnnotation;
