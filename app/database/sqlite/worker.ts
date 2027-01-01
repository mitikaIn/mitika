import sqlite3InitModule, { type BindingSpec, type Database } from "@sqlite.org/sqlite-wasm";

import { type Level, setHandler, useLogger } from "@/logging";
import {
  AssetType,
  type Book,
  type Info,
  type InfoType,
  type Item,
  type ItemType,
  type Object,
  ObjectType,
  type Settings,
} from "@/schema";
import { Sort, newSettings as newSettingsSchema } from "@/schema/settings";

import { Memory, Opfs, type Storage } from "../storage";
import { type Request, type Response } from "./common";
import {
  type BookDb,
  type InfoDb,
  type ItemDb,
  type ObjectDb,
  type SettingsDb,
  newBook,
  newBookDb,
  newInfo,
  newInfoDb,
  newItem,
  newItemDb,
  newObject,
  newObjectDb,
  newSettings,
  newSettingsDb,
} from "./schema";

function transportHandler(level: Level, component: string, message: string) {
  const response: Response = { type: "log", level, component, message };
  postMessage(response);
}

setHandler(transportHandler);

const { info } = useLogger("sqliteWorker");

const ROOT = "mitika";
const FILE_NAME = `/${ROOT}/main.sqlite3`;
const VERSION = 1;

const sqlite = await sqlite3InitModule();
const INTEGER = sqlite.capi.SQLITE_INTEGER;

let db: Database;
let storage: Storage;

if (sqlite.oo1.OpfsWlDb) {
  info("opening OPFS-WL backed database");
  db = new sqlite.oo1.OpfsWlDb(FILE_NAME, "c");
  storage = new Opfs();
} else {
  info("opening in-memory database");
  db = new sqlite.oo1.DB(":memory:", "c");
  storage = new Memory();
}

addEventListener("message", onMessage);

const ready: Response = { type: "ready" };
postMessage(ready);

function b(object: Record<string, any>): BindingSpec {
  const entries = Object.entries(object);
  const kvs = entries.map(([key, value]) => [`$${key}`, value]);
  const spec = Object.fromEntries(kvs);
  return spec;
}

async function update0To1() {
  db.exec("PRAGMA foreign_keys = ON;");

  db.transaction((db) => {
    db.exec(`
CREATE TABLE books (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  authors TEXT NOT NULL,
  tags TEXT NOT NULL,
  focus INTEGER NOT NULL,
  lastActivity TEXT NOT NULL,
  lastAudioId TEXT NULL,
  lastPdfId TEXT NULL,
  openingFirstTime INTEGER NOT NULL,
  userSetName INTEGER NOT NULL,
  userSetAuthors INTEGER NOT NULL
) STRICT;
`);

    db.exec(`
CREATE TABLE items (
  id TEXT PRIMARY KEY,
  bookId TEXT NOT NULL REFERENCES books ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  ordinal INTEGER,
  position TEXT NOT NULL,
  openingFirstTime INTEGER NOT NULL,
  userSetName INTEGER NOT NULL,
  details TEXT NOT NULL 
) STRICT;
`);

    db.exec(`
CREATE TABLE infos (
  type TEXT NOT NULL,
  itemId TEXT NOT NULL REFERENCES items ON DELETE CASCADE,
  details TEXT NOT NULL,
  PRIMARY KEY (type, itemId)
) STRICT;
`);

    db.exec(`
CREATE TABLE objects (
  id TEXT PRIMARY KEY,
  itemId TEXT NOT NULL REFERENCES items ON DELETE CASCADE,
  type TEXT NOT NULL,
  position TEXT NOT NULL,
  details TEXT NOT NULL 
) STRICT;
`);

    db.exec(`
CREATE TABLE app (
  id TEXT PRIMARY KEY,
  details TEXT NOT NULL
) STRICT;
`);
    const settings = newSettingsSchema();
    const settingsDb = newSettingsDb(settings);
    const details = JSON.stringify(settingsDb);
    db.exec({ sql: "INSERT INTO app VALUES ('settings', $details)", bind: b({ details }) });

    db.exec("PRAGMA user_version = 1");
  });

  await storage.write([ROOT, "version"], new Blob(["1"]));
}

type UpdateFn = () => Promise<void>;
const UPDATES: Record<number, UpdateFn> = { 0: update0To1 };

async function onUpdate(id: number) {
  let version = db.selectValue("PRAGMA user_version;");
  if (typeof version != "number") version = 0;
  info(`database is at v${version}`);

  if (version < VERSION) {
    for (version; version < VERSION; version += 1) {
      const updateFn = UPDATES[version];
      if (!updateFn) throw new Error(`unknown version ${version}`);
      info(`updating database to v${version + 1}`);
      await updateFn();
    }
  }

  const response: Response = { type: "update", id };
  postMessage(response);
}

async function onGetSettings(id: number) {
  const details = db.selectValue("SELECT details FROM app WHERE id = 'settings';");
  if (typeof details != "string") throw new Error("unknown settings");

  const settingsDb: SettingsDb = JSON.parse(details);
  const settings = newSettings(settingsDb);

  const response: Response = { type: "getSettings", id, settings };
  postMessage(response);
}

async function onSetSettings(id: number, settings: Settings) {
  const settingsDb = newSettingsDb(settings);
  const details = JSON.stringify(settingsDb);

  db.exec({
    sql: "UPDATE app SET details = $details WHERE id = 'settings';",
    bind: b({ details }),
  });

  const response: Response = { type: "setSettings", id };
  postMessage(response);
}

async function onGetBookTags(id: number) {
  const tagsDb = db.selectValues("SELECT tags FROM books;");

  const tags: Set<string> = new Set();
  for (const tagsStr of tagsDb) {
    if (typeof tagsStr != "string") throw new Error(`unknown tags ${tagsStr}`);
    const array = JSON.parse(tagsStr);
    for (const tag of array) tags.add(tag);
  }

  const response: Response = { type: "getBookTags", id, tags };
  postMessage(response);
}

async function onGetBooksLength(id: number, pattern: string, tags: Set<string>) {
  const length = db.selectValue(
    `
SELECT count(*) FROM books
WHERE (
  name LIKE $pattern
  OR EXISTS (SELECT 1 FROM json_each(authors) WHERE value LIKE $pattern)
  OR EXISTS (SELECT 1 FROM json_each(tags) WHERE value LIKE $pattern)
) AND (
  json_array_length($tags) = 0
  OR EXISTS (
  SELECT 1 FROM json_each(tags) WHERE value IN (SELECT value FROM json_each($tags))  
  )
);
`,
    b({ pattern: `%${pattern}%`, tags: JSON.stringify(Array.from(tags)) }),
    INTEGER,
  );

  if (length == undefined) throw new Error("length is undefined");

  const response: Response = { type: "getBooksLength", id, length };
  postMessage(response);
}

async function onGetBooks(
  id: number,
  pattern: string,
  tags: Set<string>,
  sort: Sort,
  offset: number,
  limit: number,
) {
  let orderBy;
  if (sort == Sort.Alphabetical) orderBy = "name ASC";
  else if (sort == Sort.RecentFirst) orderBy = "lastActivity DESC";
  else if (sort == Sort.RecentLast) orderBy = "lastActivity ASC";
  else if (sort == Sort.ReverseAlphabetical) orderBy = "name DESC";
  else throw new Error(`unknown sort ${sort}`);

  const bookDbs = db.selectObjects(
    `
SELECT * FROM books
WHERE (
  name LIKE $pattern
  OR EXISTS (SELECT 1 FROM json_each(authors) WHERE value LIKE $pattern)
  OR EXISTS (SELECT 1 FROM json_each(tags) WHERE value LIKE $pattern)
) AND (
  json_array_length($tags) = 0
  OR EXISTS (
  SELECT 1 FROM json_each(tags) WHERE value IN (SELECT value FROM json_each($tags))  
  )
)
ORDER BY ${orderBy}
LIMIT $limit OFFSET $offset;
`,
    b({ pattern: `%${pattern}%`, tags: JSON.stringify(Array.from(tags)), offset, limit }),
  );

  const books = bookDbs.map((bookDb) => newBook(bookDb as unknown as BookDb));

  const response: Response = { type: "getBooks", id, books };
  postMessage(response);
}

async function onGetBook(id: number, bookId: string) {
  const bookDb = db.selectObject("SELECT * FROM books WHERE id = $bookId;", b({ bookId }));

  let book = null;
  if (bookDb) book = newBook(bookDb as unknown as BookDb);

  const response: Response = { type: "getBook", id, book };
  postMessage(response);
}

async function onPutBook(id: number, book: Book) {
  const bookDb = newBookDb(book);

  db.exec({
    sql: `
INSERT INTO books VALUES 
($id, $name, $authors, $tags, $focus, $lastActivity, $lastAudioId,
 $lastPdfId, $openingFirstTime, $userSetName, $userSetAuthors)
ON CONFLICT (id) DO UPDATE SET
  name = excluded.name,
  authors = excluded.authors,
  tags = excluded.tags,
  focus = excluded.focus,
  lastActivity = excluded.lastActivity,
  lastAudioId = excluded.lastAudioId,
  lastPdfId = excluded.lastPdfId,
  openingFirstTime = excluded.openingFirstTime,
  userSetName = excluded.userSetName,
  userSetAuthors = excluded.userSetAuthors
`,
    bind: b(bookDb),
  });

  const response: Response = { type: "putBook", id };
  postMessage(response);
}

async function onDelBook(id: number, book: Book) {
  db.exec({ sql: "DELETE FROM books WHERE id = $bookId;", bind: b({ bookId: book.id }) });

  await storage.remove([ROOT, "books", book.id]);

  const response: Response = { type: "delBook", id };
  postMessage(response);
}

async function onGetBookAsset(id: number, bookId: string, assetType: AssetType) {
  const asset = await storage.read([ROOT, "books", bookId, assetType]);

  const response: Response = { type: "getBookAsset", id, asset };
  postMessage(response);
}

async function onPutBookAsset(id: number, bookId: string, assetType: AssetType, asset: Blob) {
  await storage.write([ROOT, "books", bookId, assetType], asset);

  const response: Response = { type: "putBookAsset", id };
  postMessage(response);
}

async function onDelBookAsset(id: number, bookId: string, assetType: AssetType) {
  await storage.remove([ROOT, "books", bookId, assetType]);

  const response: Response = { type: "delBookAsset", id };
  postMessage(response);
}

async function onGetItemsLength(id: number, bookId: string, pattern: string) {
  const length = db.selectValue(
    `
SELECT count(*) FROM items
WHERE bookId = $bookId AND name LIKE $pattern;
`,
    b({ bookId, pattern: `%${pattern}%` }),
    INTEGER,
  );

  if (length == undefined) throw new Error("unknown length");

  const response: Response = { type: "getItemsLength", id, length };
  postMessage(response);
}

async function onGetItems(
  id: number,
  bookId: string,
  pattern: string,
  offset: number,
  limit: number,
) {
  const itemDbs = db.selectObjects(
    `
SELECT * FROM items
WHERE bookId = $bookId AND name LIKE $pattern
ORDER BY ordinal
LIMIT $limit OFFSET $offset;
`,
    b({ bookId, pattern: `%${pattern}%`, offset, limit }),
  );

  const items = itemDbs.map((itemDb) => newItem(itemDb as unknown as ItemDb));

  const response: Response = { type: "getItems", id, items };
  postMessage(response);
}

async function onGetItem(id: number, itemId: string, itemType: ItemType) {
  const itemDb = db.selectObject(
    "SELECT * FROM items WHERE id = $itemId AND type = $itemType",
    b({ itemId, itemType }),
  );

  let item = null;
  if (itemDb) item = newItem(itemDb as unknown as ItemDb);

  const response: Response = { type: "getItem", id, item };
  postMessage(response);
}

async function onPutItem(id: number, item: Item) {
  const itemDb = newItemDb(item);

  db.exec({
    sql: `
INSERT INTO items VALUES
($id, $bookId, $name, $type, $ordinal, $position, $openingFirstTime, $userSetName, $details)
ON CONFLICT (id) DO UPDATE SET
  bookId = excluded.bookId,
  name = excluded.name,
  type = excluded.type,
  ordinal = excluded.ordinal,
  position = excluded.position,
  openingFirstTime = excluded.openingFirstTime,
  userSetName = excluded.userSetName,
  details = excluded.details;
`,
    bind: b(itemDb),
  });

  const response: Response = { type: "putItem", id };
  postMessage(response);
}

async function onDelItem(id: number, item: Item) {
  db.exec({ sql: "DELETE FROM items WHERE id = $itemId", bind: b({ itemId: item.id }) });

  await storage.remove([ROOT, "books", item.bookId, "items", item.id]);

  const response: Response = { type: "delItem", id };
  postMessage(response);
}

async function onGetItemAsset(
  id: number,
  bookId: string,
  itemId: string,
  assetType: AssetType,
  key: string | null,
) {
  const path = [ROOT, "books", bookId, "items", itemId, assetType];
  if (key != null) path.push(key);
  const asset = await storage.read(path);

  const response: Response = { type: "getItemAsset", id, asset };
  postMessage(response);
}

async function onPutItemAsset(
  id: number,
  bookId: string,
  itemId: string,
  assetType: AssetType,
  key: string | null,
  asset: Blob,
) {
  const path = [ROOT, "books", bookId, "items", itemId, assetType];
  if (key != null) path.push(key);
  await storage.write(path, asset);

  const response: Response = { type: "putItemAsset", id };
  postMessage(response);
}

async function onDelItemAsset(
  id: number,
  bookId: string,
  itemId: string,
  assetType: AssetType,
  key: string | null,
) {
  const path = [ROOT, "books", bookId, "items", itemId, assetType];
  if (key != null) path.push(key);
  await storage.remove(path);

  const response: Response = { type: "delItemAsset", id };
  postMessage(response);
}

async function onGetInfo(id: number, itemId: string, infoType: InfoType) {
  const infoDb = db.selectObject(
    `
SELECT * FROM infos 
WHERE type = $infoType AND itemId = $itemId;
`,
    b({ itemId, infoType }),
  );

  let info = null;
  if (infoDb) info = newInfo(infoDb as unknown as InfoDb);

  const response: Response = { type: "getInfo", id, info };
  postMessage(response);
}

async function onPutInfo(id: number, info: Info) {
  const infoDb = newInfoDb(info);

  db.exec({
    sql: `
INSERT INTO infos VALUES
($type, $itemId, $details)
ON CONFLICT (type, itemId) DO UPDATE SET
  details = excluded.details;
`,
    bind: b(infoDb),
  });

  const response: Response = { type: "putInfo", id };
  postMessage(response);
}

async function onGetObjectsLength(
  id: number,
  itemId: string,
  objectType: ObjectType,
  pattern: string,
) {
  let patternStmt;
  if (objectType == ObjectType.Mark) {
    patternStmt = "details ->> '$.name' LIKE $pattern";
  } else if (objectType == ObjectType.Note) {
    patternStmt = "details ->> '$.name' LIKE $pattern OR details ->> '$.description' LIKE $pattern";
  } else if (objectType == ObjectType.PdfAnnotation) {
    patternStmt = "details ->> '$.name' LIKE $pattern";
  } else {
    throw new Error(`unknown object type ${objectType}`);
  }

  const length = db.selectValue(
    `
SELECT count(*) FROM objects
WHERE itemId = $itemId AND type = $objectType AND (${patternStmt});
`,
    b({ itemId, objectType, pattern: `%${pattern}%` }),
    INTEGER,
  );

  if (length == undefined) throw new Error("unknown length");

  const response: Response = { type: "getObjectsLength", id, length };
  postMessage(response);
}

async function onGetObjects(
  id: number,
  itemId: string,
  objectType: ObjectType,
  pattern: string,
  offset: number,
  limit: number,
) {
  let patternStmt;
  if (objectType == ObjectType.Mark) {
    patternStmt = "details ->> '$.name' LIKE $pattern";
  } else if (objectType == ObjectType.Note) {
    patternStmt = "details ->> '$.name' LIKE $pattern OR details ->> '$.description' LIKE $pattern";
  } else if (objectType == ObjectType.PdfAnnotation) {
    patternStmt = "details ->> '$.name' LIKE $pattern";
  } else {
    throw new Error(`unknown object type ${objectType}`);
  }

  const objectDbs = db.selectObjects(
    `
SELECT * FROM objects
WHERE itemId = $itemId AND type = $objectType AND (${patternStmt})
ORDER BY position
LIMIT $limit OFFSET $offset;
`,
    b({ itemId, objectType, pattern: `%${pattern}%`, offset, limit }),
  );

  const objects = objectDbs.map((objectDb) => newObject(objectDb as unknown as ObjectDb));

  const response: Response = { type: "getObjects", id, objects };
  postMessage(response);
}

async function onGetObject(id: number, objectId: string, objectType: ObjectType) {
  const objectDb = db.selectObject(
    `
SELECT * FROM objects
WHERE id = $objectId AND type = $objectType;
`,
    b({ objectId, objectType }),
  );

  let object = null;
  if (objectDb) object = newObject(objectDb as unknown as ObjectDb);

  const response: Response = { type: "getObject", id, object };
  postMessage(response);
}

async function onPutObject(id: number, object: Object) {
  const objectDb = newObjectDb(object);

  db.exec({
    sql: `
INSERT INTO objects
VALUES ($id, $itemId, $type, $position, $details)
ON CONFLICT DO UPDATE SET
  itemId = excluded.itemId,
  type = excluded.type,
  position = excluded.position,
  details = excluded.details;
`,
    bind: b(objectDb),
  });

  const response: Response = { type: "putObject", id };
  postMessage(response);
}

async function onDelObject(id: number, object: Object) {
  db.exec({
    sql: `
DELETE FROM objects
WHERE id = $objectId;
`,
    bind: b({ objectId: object.id }),
  });

  const response: Response = { type: "delObject", id };
  postMessage(response);
}

function onMessage(message: MessageEvent) {
  const request: Request = message.data;

  if (request.type == "update") {
    onUpdate(request.id);
  } else if (request.type == "getSettings") {
    onGetSettings(request.id);
  } else if (request.type == "setSettings") {
    onSetSettings(request.id, request.settings);
  } else if (request.type == "getBookTags") {
    onGetBookTags(request.id);
  } else if (request.type == "getBooksLength") {
    onGetBooksLength(request.id, request.pattern, request.tags);
  } else if (request.type == "getBooks") {
    onGetBooks(
      request.id,
      request.pattern,
      request.tags,
      request.sort,
      request.offset,
      request.limit,
    );
  } else if (request.type == "getBook") {
    onGetBook(request.id, request.bookId);
  } else if (request.type == "putBook") {
    onPutBook(request.id, request.book);
  } else if (request.type == "delBook") {
    onDelBook(request.id, request.book);
  } else if (request.type == "getBookAsset") {
    onGetBookAsset(request.id, request.bookId, request.assetType);
  } else if (request.type == "putBookAsset") {
    onPutBookAsset(request.id, request.bookId, request.assetType, request.asset);
  } else if (request.type == "delBookAsset") {
    onDelBookAsset(request.id, request.bookId, request.assetType);
  } else if (request.type == "getItemsLength") {
    onGetItemsLength(request.id, request.bookId, request.pattern);
  } else if (request.type == "getItems") {
    onGetItems(request.id, request.bookId, request.pattern, request.offset, request.limit);
  } else if (request.type == "getItem") {
    onGetItem(request.id, request.itemId, request.itemType);
  } else if (request.type == "putItem") {
    onPutItem(request.id, request.item);
  } else if (request.type == "delItem") {
    onDelItem(request.id, request.item);
  } else if (request.type == "getItemAsset") {
    onGetItemAsset(request.id, request.bookId, request.itemId, request.assetType, request.key);
  } else if (request.type == "putItemAsset") {
    onPutItemAsset(
      request.id,
      request.bookId,
      request.itemId,
      request.assetType,
      request.key,
      request.asset,
    );
  } else if (request.type == "delItemAsset") {
    onDelItemAsset(request.id, request.bookId, request.itemId, request.assetType, request.key);
  } else if (request.type == "getInfo") {
    onGetInfo(request.id, request.itemId, request.infoType);
  } else if (request.type == "putInfo") {
    onPutInfo(request.id, request.info);
  } else if (request.type == "getObjectsLength") {
    onGetObjectsLength(request.id, request.itemId, request.objectType, request.pattern);
  } else if (request.type == "getObjects") {
    onGetObjects(
      request.id,
      request.itemId,
      request.objectType,
      request.pattern,
      request.offset,
      request.limit,
    );
  } else if (request.type == "getObject") {
    onGetObject(request.id, request.objectId, request.objectType);
  } else if (request.type == "putObject") {
    onPutObject(request.id, request.object);
  } else if (request.type == "delObject") {
    onDelObject(request.id, request.object);
  } else {
    throw new Error(`unknown request type ${(request as any).type}`);
  }
}
