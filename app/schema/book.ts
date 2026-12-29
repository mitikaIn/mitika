import { id } from "./id";

export interface Book {
  id: string;
  name: string;
  authors: string[];
  tags: Set<string>;
  focus: boolean;
  lastActivity: Date;
  lastAudioId: string | null;
  lastPdfId: string | null;
  openingFirstTime: boolean;
  userSetName: boolean;
  userSetAuthors: boolean;
}

export function newBook(name: string): Book {
  return {
    id: id(),
    name,
    authors: [],
    tags: new Set(),
    lastActivity: new Date(),
    focus: false,
    lastAudioId: null,
    lastPdfId: null,
    openingFirstTime: true,
    userSetName: false,
    userSetAuthors: false,
  };
}
