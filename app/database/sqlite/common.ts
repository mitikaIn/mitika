import { type Level } from "@/logging";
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

type RequestBase =
  | { type: "update" }
  | { type: "getSettings" }
  | { type: "setSettings"; settings: Settings }
  | { type: "getBookTags" }
  | { type: "getBooksLength"; pattern: string; tags: Set<string> }
  | {
      type: "getBooks";
      pattern: string;
      tags: Set<string>;
      sort: Sort;
      offset: number;
      limit: number;
    }
  | { type: "getBook"; bookId: string }
  | { type: "putBook"; book: Book }
  | { type: "delBook"; book: Book }
  | { type: "getBookAsset"; bookId: string; assetType: AssetType }
  | { type: "putBookAsset"; bookId: string; assetType: AssetType; asset: Blob }
  | { type: "delBookAsset"; bookId: string; assetType: AssetType }
  | { type: "getItemsLength"; bookId: string; pattern: string }
  | { type: "getItems"; bookId: string; pattern: string; offset: number; limit: number }
  | { type: "getItem"; itemId: string; itemType: ItemType }
  | { type: "putItem"; item: Item }
  | { type: "delItem"; item: Item }
  | {
      type: "getItemAsset";
      bookId: string;
      itemId: string;
      assetType: AssetType;
      key: string | null;
    }
  | {
      type: "putItemAsset";
      bookId: string;
      itemId: string;
      assetType: AssetType;
      key: string | null;
      asset: Blob;
    }
  | {
      type: "delItemAsset";
      bookId: string;
      itemId: string;
      assetType: AssetType;
      key: string | null;
    }
  | { type: "getInfo"; itemId: string; infoType: InfoType }
  | { type: "putInfo"; info: Info }
  | { type: "getObjectsLength"; itemId: string; objectType: ObjectType; pattern: string }
  | {
      type: "getObjects";
      itemId: string;
      objectType: ObjectType;
      pattern: string;
      offset: number;
      limit: number;
    }
  | { type: "getObject"; objectId: string; objectType: ObjectType }
  | { type: "putObject"; object: Object }
  | { type: "delObject"; object: Object };

export type Request = RequestBase & { id: number };

type ResponseBase =
  | { type: "update" }
  | { type: "getSettings"; settings: Settings }
  | { type: "setSettings" }
  | { type: "getBookTags"; tags: Set<string> }
  | { type: "getBooksLength"; length: number }
  | { type: "getBooks"; books: Book[] }
  | { type: "getBook"; book: Book | null }
  | { type: "putBook" }
  | { type: "delBook" }
  | { type: "getBookAsset"; asset: Blob | null }
  | { type: "putBookAsset" }
  | { type: "delBookAsset" }
  | { type: "getItemsLength"; length: number }
  | { type: "getItems"; items: Item[] }
  | { type: "getItem"; item: Item | null }
  | { type: "putItem" }
  | { type: "delItem" }
  | { type: "getItemAsset"; asset: Blob | null }
  | { type: "putItemAsset" }
  | { type: "delItemAsset" }
  | { type: "getInfo"; info: Info | null }
  | { type: "putInfo" }
  | { type: "getObjectsLength"; length: number }
  | { type: "getObjects"; objects: Object[] }
  | { type: "getObject"; object: Object | null }
  | { type: "putObject" }
  | { type: "delObject" };

export type Response =
  | { type: "ready" }
  | { type: "log"; level: Level; component: string; message: string }
  | (ResponseBase & { id: number });
