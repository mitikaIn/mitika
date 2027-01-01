import { inject, useLogger } from "@/logging";
import {
  type AssetType,
  type Book,
  type Info,
  type InfoType,
  type Item,
  type ItemType,
  type Object,
  type ObjectType,
  type Settings,
} from "@/schema";
import { type Sort } from "@/schema/settings";

import { type Database } from "../database";
import { type Request, type Response } from "./common";

const { f, debug } = useLogger("sqliteProxy");

export class Proxy implements Database {
  private worker: Worker;

  private readyPromise = Promise.withResolvers<void>();
  private requestId = 0;
  private promises: Map<number, PromiseWithResolvers<any>> = new Map();

  constructor() {
    this.worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    this.worker.addEventListener("message", (message) => this.onMessage(message));
    this.worker.addEventListener("error", (error) => this.onError(error));
  }

  private async onMessage(message: MessageEvent) {
    const response = message.data as Response;

    if (response.type == "ready") {
      this.readyPromise.resolve();
      return;
    }

    if (response.type == "log") {
      inject(response.level, response.component, response.message);
      return;
    }

    const { resolve } = this.promises.get(response.id) ?? { resolve: undefined };
    if (!resolve) throw new Error(`unknown response ${response.id}`);

    if (response.type == "update") resolve(null);
    else if (response.type == "getSettings") resolve(response.settings);
    else if (response.type == "setSettings") resolve(null);
    else if (response.type == "getBookTags") resolve(response.tags);
    else if (response.type == "getBooksLength") resolve(response.length);
    else if (response.type == "getBooks") resolve(response.books);
    else if (response.type == "getBook") resolve(response.book);
    else if (response.type == "putBook") resolve(null);
    else if (response.type == "delBook") resolve(null);
    else if (response.type == "getBookAsset") resolve(response.asset);
    else if (response.type == "putBookAsset") resolve(null);
    else if (response.type == "delBookAsset") resolve(null);
    else if (response.type == "getItemsLength") resolve(response.length);
    else if (response.type == "getItems") resolve(response.items);
    else if (response.type == "getItem") resolve(response.item);
    else if (response.type == "putItem") resolve(null);
    else if (response.type == "delItem") resolve(null);
    else if (response.type == "getItemAsset") resolve(response.asset);
    else if (response.type == "putItemAsset") resolve(null);
    else if (response.type == "delItemAsset") resolve(null);
    else if (response.type == "getInfo") resolve(response.info);
    else if (response.type == "putInfo") resolve(null);
    else if (response.type == "getObjectsLength") resolve(response.length);
    else if (response.type == "getObjects") resolve(response.objects);
    else if (response.type == "getObject") resolve(response.object);
    else if (response.type == "putObject") resolve(null);
    else if (response.type == "delObject") resolve(null);
    else throw new Error(`unknown response ${response}`);
  }

  private onError(error: any) {
    throw error;
  }

  private async ready() {
    await this.readyPromise.promise;
  }

  private async send<T>(request: Request): Promise<T> {
    await this.ready();

    if (request.type == "putBook") debug(f`putting book ${request.book}`);
    else if (request.type == "putItem") debug(f`putting item ${request.item}`);

    const promiseWithResolvers = Promise.withResolvers<T>();
    this.promises.set(request.id, promiseWithResolvers);

    this.worker.postMessage(request);

    return promiseWithResolvers.promise;
  }

  async update() {
    const id = this.requestId++;
    const request = { type: "update", id } as const;
    await this.send(request);
  }

  async getSettings(): Promise<Settings> {
    const id = this.requestId++;
    const request = { type: "getSettings", id } as const;
    const settings: Settings = await this.send(request);
    return settings;
  }

  async setSettings(settings: Settings) {
    const id = this.requestId++;
    const request = { type: "setSettings", id, settings } as const;
    await this.send(request);
  }

  async getBookTags(): Promise<Set<string>> {
    const id = this.requestId++;
    const request = { type: "getBookTags", id } as const;
    const tags: Set<string> = await this.send(request);
    return tags;
  }

  async getBooksLength(pattern: string, tags: Set<string>): Promise<number> {
    const id = this.requestId++;
    const request = { type: "getBooksLength", id, pattern, tags } as const;
    const length: number = await this.send(request);
    return length;
  }

  async getBooks(
    pattern: string,
    tags: Set<string>,
    sort: Sort,
    offset: number,
    limit: number,
  ): Promise<Book[]> {
    const id = this.requestId++;
    const request = { type: "getBooks", id, pattern, tags, sort, offset, limit } as const;
    const books: Book[] = await this.send(request);
    return books;
  }

  async getBook(bookId: string): Promise<Book | null> {
    const id = this.requestId++;
    const request = { type: "getBook", id, bookId } as const;
    const book: Book = await this.send(request);
    return book;
  }

  async putBook(book: Book) {
    const id = this.requestId++;
    const request = { type: "putBook", id, book } as const;
    await this.send(request);
  }

  async delBook(book: Book) {
    const id = this.requestId++;
    const request = { type: "delBook", id, book } as const;
    await this.send(request);
  }

  async getBookAsset(bookId: string, assetType: AssetType): Promise<Blob | null> {
    const id = this.requestId++;
    const request = { type: "getBookAsset", id, bookId, assetType } as const;
    const asset: Blob = await this.send(request);
    return asset;
  }

  async putBookAsset(bookId: string, assetType: AssetType, asset: Blob) {
    const id = this.requestId++;
    const request = { type: "putBookAsset", id, bookId, assetType, asset } as const;
    await this.send(request);
  }

  async delBookAsset(bookId: string, assetType: AssetType) {
    const id = this.requestId++;
    const request = { type: "delBookAsset", id, bookId, assetType } as const;
    await this.send(request);
  }

  async getItemsLength(bookId: string, pattern: string): Promise<number> {
    const id = this.requestId++;
    const request = { type: "getItemsLength", id, bookId, pattern } as const;
    const length: number = await this.send(request);
    return length;
  }

  async getItems(bookId: string, pattern: string, offset: number, limit: number): Promise<Item[]> {
    const id = this.requestId++;
    const request = { type: "getItems", id, bookId, pattern, offset, limit } as const;
    const items: Item[] = await this.send(request);
    return items;
  }

  async getItem<T extends ItemType>(
    itemId: string,
    itemType: T,
  ): Promise<Extract<Item, { type: T }> | null> {
    const id = this.requestId++;
    const request = { type: "getItem", id, itemId, itemType } as const;
    const item: Extract<Item, { type: T }> = await this.send(request);
    return item;
  }

  async putItem(item: Item) {
    const id = this.requestId++;
    const request = { type: "putItem", id, item } as const;
    await this.send(request);
  }

  async delItem(item: Item) {
    const id = this.requestId++;
    const request = { type: "delItem", id, item } as const;
    await this.send(request);
  }

  async getItemAsset(
    bookId: string,
    itemId: string,
    assetType: AssetType,
    key: string | null,
  ): Promise<Blob | null> {
    const id = this.requestId++;
    const request = { type: "getItemAsset", id, bookId, itemId, assetType, key } as const;
    const asset: Blob = await this.send(request);
    return asset;
  }

  async putItemAsset(
    bookId: string,
    itemId: string,
    assetType: AssetType,
    key: string | null,
    asset: Blob,
  ) {
    const id = this.requestId++;
    const request = { type: "putItemAsset", id, bookId, itemId, assetType, key, asset } as const;
    await this.send(request);
  }

  async delItemAsset(
    bookId: string,
    itemId: string,
    assetType: AssetType,
    key: string | null,
  ): Promise<void> {
    const id = this.requestId++;
    const request = { type: "delItemAsset", id, bookId, itemId, key, assetType } as const;
    await this.send(request);
  }

  async getInfo<T extends InfoType>(
    itemId: string,
    infoType: T,
  ): Promise<Extract<Info, { type: T }> | null> {
    const id = this.requestId++;
    const request = { type: "getInfo", id, itemId, infoType } as const;
    const info: Extract<Info, { type: T }> = await this.send(request);
    return info;
  }

  async putInfo(info: Info) {
    const id = this.requestId++;
    const request = { type: "putInfo", id, info } as const;
    await this.send(request);
  }

  async getObjectsLength(itemId: string, objectType: ObjectType, pattern: string): Promise<number> {
    const id = this.requestId++;
    const request = { type: "getObjectsLength", id, itemId, objectType, pattern } as const;
    const length: number = await this.send(request);
    return length;
  }

  async getObjects<T extends ObjectType>(
    itemId: string,
    objectType: T,
    pattern: string,
    offset: number,
    limit: number,
  ): Promise<Extract<Object, { type: T }>[]> {
    const id = this.requestId++;
    const request = { type: "getObjects", id, itemId, objectType, pattern, offset, limit } as const;
    const objects: Extract<Object, { type: T }>[] = await this.send(request);
    return objects;
  }

  async getObject<T extends ObjectType>(
    objectId: string,
    objectType: T,
  ): Promise<Extract<Object, { type: T }> | null> {
    const id = this.requestId++;
    const request = { type: "getObject", id, objectId, objectType } as const;
    const object: Extract<Object, { type: T }> = await this.send(request);
    return object;
  }

  async putObject(object: Object) {
    const id = this.requestId++;
    const request = { type: "putObject", id, object } as const;
    await this.send(request);
  }

  async delObject(object: Object) {
    const id = this.requestId++;
    const request = { type: "delObject", id, object } as const;
    await this.send(request);
  }
}
