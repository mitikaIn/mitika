import type { Chapter } from "@mitikaIn/parkhi";

import { type Outline } from "@/schema";

import { Proxy } from "./proxy";

export interface Metadata {
  name: string | null;
  authors: string[];
  cover: Blob | null;
  outlines: Outline[];
}

function toOutline(chapter: Chapter): Outline {
  const entry: Outline = {
    name: chapter.name,
    position: [chapter.position],
    children: chapter.children.map(toOutline),
  };

  return entry;
}

export async function getMetadata(blob: Blob): Promise<Metadata | null> {
  const proxy = new Proxy();

  const {
    name = null,
    authors = [],
    cover = null,
    chapters = [],
  } = (await proxy.parse(blob)) || {};
  const outlines = chapters.map(toOutline);
  const metadata = { name, authors, cover, outlines };

  return metadata;
}
