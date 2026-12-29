import type { Quad } from "mupdf";

import {
  type Metadata,
  type Node,
  type Request,
  type Response,
  type SearchLineResult,
} from "./common";
import { Queue, type Task, TaskCancelledError } from "./queue";

interface GetImageData {
  scale: number;
}

interface SearchData {
  query: string;
}

export class Proxy {
  private worker: Worker;

  private readyPromise = Promise.withResolvers<void>();
  private openPromise: PromiseWithResolvers<void> | null = null;
  private authenticatePromise: PromiseWithResolvers<boolean> | null = null;
  private metadataPromise: PromiseWithResolvers<Metadata> | null = null;

  private previews = new Map<number, Blob>();
  private previewsQueue = new Queue<Blob, null>((index) => this.dispatchGetPreview(index), true);
  private imagesQueue = new Queue<ImageBitmap, GetImageData>((index, data) =>
    this.dispatchGetImage(index, data),
  );
  private nodesQueue = new Queue<Node[], null>((index) => this.dispatchGetNodes(index));
  private searchLinesQueue = new Queue<SearchLineResult[], SearchData>((index, data) =>
    this.dispatchSearchLines(index, data),
  );
  private searchQueue = new Queue<Quad[][], SearchData>((index, data) =>
    this.dispatchSearch(index, data),
  );

  constructor(private previewSize: number) {
    this.worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    this.worker.addEventListener("message", (message) => this.onMessage(message));
    this.worker.addEventListener("error", (error) => this.onError(error));
  }

  private onReady() {
    this.readyPromise.resolve();
  }

  private onOpen() {
    this.openPromise!.resolve();
  }

  private onAuthenticate(opened: boolean) {
    this.authenticatePromise!.resolve(opened);
  }

  private onGetMetadata(metadata: Metadata) {
    this.metadataPromise!.resolve(metadata);
  }

  private onGetPreview(index: number, preview: Blob) {
    this.previews.set(index, preview);
    this.previewsQueue.resolve(index, preview);
  }

  private onGetImage(index: number, image: ImageBitmap) {
    this.imagesQueue.resolve(index, image);
  }

  private onGetNodes(index: number, nodes: Node[]) {
    this.nodesQueue.resolve(index, nodes);
  }

  private onSearchLines(index: number, results: SearchLineResult[]) {
    this.searchLinesQueue.resolve(index, results);
  }

  private onSearch(index: number, results: Quad[][]) {
    this.searchQueue.resolve(index, results);
  }

  private async onMessage(message: MessageEvent) {
    const response = message.data as Response;

    if (response.type == "ready") this.onReady();
    else if (response.type == "open") this.onOpen();
    else if (response.type == "authenticate") this.onAuthenticate(response.opened);
    else if (response.type == "getMetadata") this.onGetMetadata(response.metadata);
    else if (response.type == "getPreview") this.onGetPreview(response.index, response.preview);
    else if (response.type == "getImage") this.onGetImage(response.index, response.image);
    else if (response.type == "getNodes") this.onGetNodes(response.index, response.nodes);
    else if (response.type == "searchLines") this.onSearchLines(response.index, response.results);
    else if (response.type == "search") this.onSearch(response.index, response.results);
    else throw new Error(`unknown response ${response}`);
  }

  private onError(error: any) {
    throw error;
  }

  private send(request: Request) {
    this.worker.postMessage(request);
  }

  async open(blob: Blob) {
    await this.readyPromise.promise;

    this.openPromise = Promise.withResolvers();
    const request = { type: "open", blob } as const;
    this.send(request);
    await this.openPromise.promise;
  }

  async authenticate(password: string): Promise<boolean> {
    this.authenticatePromise = Promise.withResolvers();

    const request = { type: "authenticate", password } as const;
    this.send(request);
    const opened = await this.authenticatePromise.promise;

    return opened;
  }

  async getMetadata(): Promise<Metadata> {
    this.metadataPromise = Promise.withResolvers();

    const request = { type: "getMetadata" } as const;
    this.send(request);
    const metadata = await this.metadataPromise.promise;

    return metadata;
  }

  private dispatchGetPreview(index: number) {
    const preview = this.previews.get(index);

    if (preview) {
      this.previewsQueue.resolve(index, preview);
      return;
    }

    const request = { type: "getPreview", index, size: this.previewSize } as const;
    this.send(request);
  }

  getPreview(index: number): Task<Blob> {
    const task = this.previewsQueue.put(index, null);
    return task;
  }

  private dispatchGetImage(index: number, data: GetImageData) {
    const request = { type: "getImage", index, ...data } as const;
    this.send(request);
  }

  getImage(index: number, scale: number): Task<ImageBitmap> {
    const task = this.imagesQueue.put(index, { scale });
    return task;
  }

  private dispatchGetNodes(index: number) {
    const request = { type: "getNodes", index } as const;
    this.send(request);
  }

  getNodes(index: number): Task<Node[]> {
    const task = this.nodesQueue.put(index, null);
    return task;
  }

  private dispatchSearchLines(index: number, data: SearchData) {
    const request = { type: "searchLines", index, ...data } as const;
    this.send(request);
  }

  searchLines(index: number, query: string): Task<SearchLineResult[]> {
    const task = this.searchLinesQueue.put(index, { query });
    return task;
  }

  private dispatchSearch(index: number, data: SearchData) {
    const request = { type: "search", index, ...data } as const;
    this.send(request);
  }

  search(index: number, query: string): Task<Quad[][]> {
    const task = this.searchQueue.put(index, { query });
    return task;
  }

  close() {
    if (this.openPromise != null) this.openPromise.reject(new TaskCancelledError());
    if (this.authenticatePromise != null) this.authenticatePromise.reject(new TaskCancelledError());

    this.previewsQueue.clear();
    this.imagesQueue.clear();
    this.nodesQueue.clear();
    this.searchLinesQueue.clear();
    this.searchQueue.clear();

    this.worker.terminate();
  }
}
