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

export interface Database {
  update(): Promise<void>;

  getSettings(): Promise<Settings>;
  setSettings(settings: Settings): Promise<void>;

  getBookTags(): Promise<Set<string>>;
  getBooksLength(pattern: string, tags: Set<string>): Promise<number>;
  getBooks(
    pattern: string,
    tags: Set<string>,
    sort: Sort,
    offset: number,
    limit: number,
  ): Promise<Book[]>;

  getBook(id: string): Promise<Book | null>;
  putBook(book: Book): Promise<void>;
  delBook(book: Book): Promise<void>;

  getBookAsset(id: string, type: AssetType): Promise<Blob | null>;
  putBookAsset(id: string, type: AssetType, asset: Blob): Promise<void>;
  delBookAsset(id: string, type: AssetType): Promise<void>;

  getItemsLength(bookId: string, pattern: string): Promise<number>;
  getItems(bookId: string, pattern: string, offset: number, limit: number): Promise<Item[]>;

  getItem<T extends ItemType>(id: string, type: T): Promise<Extract<Item, { type: T }> | null>;
  putItem(item: Item): Promise<void>;
  delItem(item: Item): Promise<void>;

  getItemAsset(
    bookId: string,
    id: string,
    type: AssetType,
    key: string | null,
  ): Promise<Blob | null>;
  putItemAsset(
    bookId: string,
    id: string,
    type: AssetType,
    key: string | null,
    asset: Blob,
  ): Promise<void>;
  delItemAsset(bookId: string, id: string, type: AssetType, key: string | null): Promise<void>;

  getInfo<T extends InfoType>(itemId: string, type: T): Promise<Extract<Info, { type: T }> | null>;
  putInfo(info: Info): Promise<void>;

  getObjectsLength(itemId: string, type: ObjectType, pattern: string): Promise<number>;
  getObjects<T extends ObjectType>(
    itemId: string,
    type: T,
    pattern: string,
    offset: number,
    limit: number,
  ): Promise<Extract<Object, { type: T }>[]>;

  getObject<T extends ObjectType>(
    id: string,
    type: T,
  ): Promise<Extract<Object, { type: T }> | null>;
  putObject(object: Object): Promise<void>;
  delObject(object: Object): Promise<void>;
}
