import {
  ColorSpace,
  type DisplayList,
  Document,
  DrawDevice,
  LinkDestination,
  Matrix,
  Pixmap,
  Rect,
} from "mupdf";

import type {
  Metadata,
  Node,
  Request,
  Response,
  SearchLineResult,
} from "@/components/Pdf/muPdf/common";
import type { Outline, PdfPosition } from "@/schema";

type OutlineItem = NonNullable<ReturnType<Document["loadOutline"]>>[number];

type StructuredTextLine = {
  wmode: 0 | 1;
  bbox: { x: number; y: number; w: number; h: number };
  font: {
    name: string;
    family: "serif" | "sans-serif" | "monospace";
    weight: "normal" | "bold";
    style: "normal" | "italic";
    size: number;
  };
  x: number;
  y: number;
  text: string;
};

type StructuredTextBlock = {
  type: "image" | "text";
  bbox: { x: number; y: number; w: number; h: number };
  lines: StructuredTextLine[];
};

type StructuredTextPage = { blocks: StructuredTextBlock[] };

interface Line {
  x: number;
  y: number;
  text: string;
}

let doc: Document | null = null;
const displayLists: Map<number, DisplayList> = new Map();
const linesCache: Map<number, Line[]> = new Map();
const canvas = new OffscreenCanvas(0, 0);

addEventListener("message", onMessage);

const ready: Response = { type: "ready" };
postMessage(ready);

function loadDisplayList(index: number): DisplayList {
  let displayList = displayLists.get(index);
  if (displayList) return displayList;

  const page = doc!.loadPage(index);
  displayList = page.toDisplayList();
  displayLists.set(index, displayList);

  page.destroy();

  return displayList;
}

async function onOpen(blob: Blob) {
  doc = Document.openDocument(await blob.arrayBuffer());
  const response: Response = { type: "open" };
  postMessage(response);
}

function onAuthenticate(password: string) {
  const result = doc!.authenticatePassword(password);
  const opened = result == 0;
  const response: Response = { type: "authenticate", opened };
  postMessage(response);
}

function resolveDestination(dest: LinkDestination): PdfPosition {
  let x = 0;
  let y = 0;
  if (["FitV", "FitBV", "FitR", "XYZ"].includes(dest.type)) {
    x = dest.x;
  }
  if (["FitH", "FitBH", "FitR", "XYZ"].includes(dest.type)) {
    y = dest.y;
  }

  const index = dest.page;

  const position: PdfPosition = [index, x, y];
  return position;
}

function toOutline(outlineItem: OutlineItem): Outline {
  if (!outlineItem.uri) {
    throw new Error("outline item does not have a URI");
  }
  const dest = doc!.resolveLinkDestination(outlineItem.uri);
  const position = resolveDestination(dest);

  const name = outlineItem.title || "";

  const children = (outlineItem.down || []).map(toOutline);

  return { name, position, children };
}

function onGetMetadata() {
  const name = doc!.getMetaData(Document.META_INFO_TITLE) || null;

  const author = doc!.getMetaData(Document.META_INFO_AUTHOR);
  const authors = [];
  if (author) authors.push(author);

  const coverPage = doc!.loadPage(0);
  const pixmap = coverPage.toPixmap(Matrix.identity, ColorSpace.DeviceRGB);
  const cover = new Blob([pixmap.asPNG() as Uint8Array<ArrayBuffer>]);
  pixmap.destroy();

  const outlines = (doc!.loadOutline() || []).map(toOutline);

  const len = doc!.countPages();
  const pages = [];

  for (let index = 0; index < len; index++) {
    const page = doc!.loadPage(index);
    const name = page.getLabel();
    const [x0, y0, x1, y1] = page.getBounds();
    const width = x1 - x0;
    const height = y1 - y0;
    const pageInfo = { index, name, width, height };
    pages.push(pageInfo);
    page.destroy();
  }

  const metadata: Metadata = { name, authors, cover, outlines, pages };

  const response: Response = { type: "getMetadata", metadata };
  postMessage(response);
}

async function onGetPreview(index: number, size: number) {
  const displayList = loadDisplayList(index);

  const [x0, y0, x1, y1] = displayList.getBounds();
  const w = x1 - x0;
  const h = y1 - y0;

  let scale = 1;
  if (w >= size || h >= size) {
    scale = Math.min(size / w, size / h);
  }
  const transform = Matrix.scale(scale, scale);
  const transformedBounds = Rect.transform([x0, y0, x1, y1], transform);

  const pixmap = new Pixmap(ColorSpace.DeviceRGB, transformedBounds, true);
  pixmap.clear(255);

  const device = new DrawDevice(Matrix.identity, pixmap);
  displayList.run(device, transform);

  device.close();
  device.destroy();

  const png = pixmap.asPNG();
  pixmap.destroy();

  const preview = new Blob([png as Uint8Array<ArrayBuffer>]);

  const response: Response = { type: "getPreview", index, preview };
  postMessage(response);
}

async function onGetImage(index: number, scale: number) {
  const displayList = loadDisplayList(index);

  const transform = Matrix.scale(scale, scale);
  const transformedBounds = Rect.transform(displayList.getBounds(), transform);

  const pixmap = new Pixmap(ColorSpace.DeviceRGB, transformedBounds, true);
  pixmap.clear(255);

  const device = new DrawDevice(Matrix.identity, pixmap);
  displayList.run(device, transform);

  device.close();
  device.destroy();

  const pixels = new Uint8ClampedArray(pixmap.getPixels());
  const imageData = new ImageData(pixels, pixmap.getWidth(), pixmap.getHeight());
  const image = await createImageBitmap(imageData);

  pixmap.destroy();

  const response: Response = { type: "getImage", index, image } as const;
  postMessage(response, [image]);
}

async function onGetNodes(index: number) {
  const page = doc!.loadPage(index);

  const json = page.toStructuredText("preserve-spans").asJSON();
  const text: StructuredTextPage = JSON.parse(json);

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("unable to get 2D context");

  const nodes: Node[] = [];
  const lines: Line[] = [];

  for (const block of text.blocks) {
    if (block.type == "image") {
      const node: Node = { type: "image", bbox: block.bbox };
      nodes.push(node);
    }

    for (const line of block.lines) {
      ctx.font = `${line.font.style} ${line.font.weight} ${line.font.size}px ${line.font.family}`;
      const metrics = ctx.measureText(line.text);
      const node: Node = {
        type: "text",
        bbox: line.bbox,
        font: line.font,
        text: line.text,
        transform: `scaleX(${line.bbox.w / metrics.width})`,
      };
      nodes.push(node);
      lines.push({ x: line.bbox.x, y: line.bbox.y, text: line.text });
    }
  }

  linesCache.set(index, lines);

  const links = page.getLinks();
  for (const link of links) {
    let node: Node;
    const [x0, y0, x1, y1] = link.getBounds();
    const bbox = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    if (link.isExternal()) {
      node = { type: "externalLink", bbox, uri: link.getURI() };
    } else {
      const position = resolveDestination(doc!.resolveLinkDestination(link.getURI()));
      node = { type: "internalLink", bbox, position };
    }
    nodes.push(node);
  }

  page.destroy();

  const response: Response = { type: "getNodes", index, nodes };
  postMessage(response);
}

async function onSearchLines(index: number, query: string) {
  let lines: Line[] = [];

  if (!linesCache.has(index)) {
    const displayList = loadDisplayList(index);

    const json = displayList.toStructuredText("preserve-spans").asJSON();
    const text: StructuredTextPage = JSON.parse(json);

    for (const block of text.blocks) {
      for (const line of block.lines)
        lines.push({ x: line.bbox.x, y: line.bbox.y, text: line.text });
    }

    linesCache.set(index, lines);
  }

  lines = linesCache.get(index)!;

  const normalized = query.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const regex = new RegExp(`(${normalized})`, "i");
  const results: SearchLineResult[] = [];
  for (const line of lines) {
    const splits = line.text.split(regex);
    if (splits.length == 1) continue;
    results.push({ index, x: line.x, y: line.y, splits });
  }

  const response: Response = { type: "searchLines", index, results };
  postMessage(response);
}

async function onSearch(index: number, query: string) {
  const displayList = loadDisplayList(index);

  const results = displayList.search(query, "ignore-case,ignore-diacritics");

  const response: Response = { type: "search", index, results };
  postMessage(response);
}

function onMessage(message: MessageEvent) {
  const request: Request = message.data;

  if (request.type == "open") {
    if (doc) throw new Error(`a document is already open`);
    onOpen(request.blob);
    return;
  }

  if (!doc) throw new Error("no document is open");

  if (request.type == "authenticate") onAuthenticate(request.password);
  else if (request.type == "getMetadata") onGetMetadata();
  else if (request.type == "getPreview") onGetPreview(request.index, request.size);
  else if (request.type == "getImage") onGetImage(request.index, request.scale);
  else if (request.type == "getNodes") onGetNodes(request.index);
  else if (request.type == "searchLines") onSearchLines(request.index, request.query);
  else if (request.type == "search") onSearch(request.index, request.query);
  else throw new Error(`unknown request ${request}`);
}
