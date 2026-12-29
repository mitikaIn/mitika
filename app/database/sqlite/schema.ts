import {
  type Book,
  type Info,
  InfoType,
  type Item,
  ItemType,
  type Object,
  ObjectType,
  type Settings,
} from "@/schema";

export interface BookDb {
  id: string;
  name: string;
  authors: string;
  tags: string;
  focus: number;
  lastActivity: string;
  lastAudioId: string | null;
  lastPdfId: string | null;
  openingFirstTime: number;
  userSetName: number;
  userSetAuthors: number;
}

export function newBookDb(book: Book): BookDb {
  return {
    id: book.id,
    name: book.name,
    authors: JSON.stringify(book.authors),
    tags: JSON.stringify(Array.from(book.tags)),
    focus: book.focus ? 1 : 0,
    lastActivity: book.lastActivity.toISOString(),
    lastAudioId: book.lastAudioId,
    lastPdfId: book.lastPdfId,
    openingFirstTime: book.openingFirstTime ? 1 : 0,
    userSetName: book.userSetName ? 1 : 0,
    userSetAuthors: book.userSetAuthors ? 1 : 0,
  };
}

export function newBook(bookDb: BookDb): Book {
  return {
    id: bookDb.id,
    name: bookDb.name,
    authors: JSON.parse(bookDb.authors),
    tags: new Set(JSON.parse(bookDb.tags)),
    focus: bookDb.focus == 1,
    lastActivity: new Date(bookDb.lastActivity),
    lastAudioId: bookDb.lastAudioId,
    lastPdfId: bookDb.lastPdfId,
    openingFirstTime: bookDb.openingFirstTime == 1,
    userSetName: bookDb.userSetName == 1,
    userSetAuthors: bookDb.userSetAuthors == 1,
  };
}

export interface ItemDb {
  id: string;
  bookId: string;
  name: string;
  type: string;
  ordinal: number;
  position: string;
  openingFirstTime: number;
  userSetName: number;
  details: string;
}

export function newItemDb(item: Item): ItemDb {
  let details;
  if (item.type == ItemType.Audio) {
    details = { rate: item.rate, volume: item.volume };
  } else if (item.type == ItemType.Pdf) {
    details = {
      colorScheme: item.colorScheme,
      layout: item.layout,
      rotation: item.rotation,
      flip: item.flip ? 1 : 0,
      scale: item.scale,
      resizePolicy: item.resizePolicy,
      interaction: item.interaction,
    };
  } else {
    throw new Error(`unknown item type ${(item as any).type}`);
  }
  const detailsDb = JSON.stringify(details);

  return {
    id: item.id,
    bookId: item.bookId,
    name: item.name,
    type: item.type,
    ordinal: item.ordinal,
    position: JSON.stringify(item.position),
    openingFirstTime: item.openingFirstTime ? 1 : 0,
    userSetName: item.userSetName ? 1 : 0,
    details: detailsDb,
  };
}

export function newItem(itemDb: ItemDb): Item {
  const base = {
    id: itemDb.id,
    bookId: itemDb.bookId,
    name: itemDb.name,
    ordinal: itemDb.ordinal,
    position: JSON.parse(itemDb.position),
    openingFirstTime: itemDb.openingFirstTime === 1,
    userSetName: itemDb.userSetName === 1,
  };

  const detailsDb = JSON.parse(itemDb.details);
  if (itemDb.type == ItemType.Audio) {
    return { ...base, type: ItemType.Audio, rate: detailsDb.rate, volume: detailsDb.volume };
  } else if (itemDb.type == ItemType.Pdf) {
    return {
      ...base,
      type: ItemType.Pdf,
      colorScheme: detailsDb.colorScheme,
      layout: detailsDb.layout,
      rotation: detailsDb.rotation,
      flip: detailsDb.flip == 1,
      scale: detailsDb.scale as number,
      resizePolicy: detailsDb.resizePolicy,
      interaction: detailsDb.interaction,
    };
  } else {
    throw new Error(`unknown item type ${itemDb.type}`);
  }
}

export interface InfoDb {
  itemId: string;
  type: string;
  details: string;
}

export function newInfoDb(info: Info): InfoDb {
  let details;
  if (info.type == InfoType.Outlines) {
    details = { content: JSON.stringify(info.content) };
  } else if (info.type == InfoType.PdfPages) {
    details = { content: JSON.stringify(info.content) };
  } else {
    throw new Error(`unkown info type ${(info as any).type}`);
  }
  const detailsDb = JSON.stringify(details);

  return { type: info.type, itemId: info.itemId, details: detailsDb };
}

export function newInfo(infoDb: InfoDb): Info {
  const base = { itemId: infoDb.itemId };

  const detailsDb = JSON.parse(infoDb.details);
  if (infoDb.type == InfoType.Outlines) {
    return { ...base, type: InfoType.Outlines, content: JSON.parse(detailsDb.content) };
  } else if (infoDb.type == InfoType.PdfPages) {
    return { ...base, type: InfoType.PdfPages, content: JSON.parse(detailsDb.content) };
  } else {
    throw new Error(`unkown info type ${infoDb.type}`);
  }
}

export interface ObjectDb {
  id: string;
  itemId: string;
  type: string;
  position: string;
  details: string;
}

export function newObjectDb(object: Object): ObjectDb {
  let details;
  if (object.type == ObjectType.Mark) {
    details = { name: object.name };
  } else if (object.type == ObjectType.Note) {
    details = { name: object.name, description: object.description };
  } else if (object.type == ObjectType.PdfAnnotation) {
    details = { name: object.name, width: object.width, height: object.height };
  } else {
    throw new Error(`unknown object type ${(object as any).type}`);
  }
  const detailsDb = JSON.stringify(details);

  return {
    id: object.id,
    itemId: object.itemId,
    type: object.type,
    position: JSON.stringify(object.position),
    details: detailsDb,
  };
}

export function newObject(objectDb: ObjectDb): Object {
  const base = {
    id: objectDb.id,
    itemId: objectDb.itemId,
    position: JSON.parse(objectDb.position),
  };

  const detailsDb = JSON.parse(objectDb.details);
  if (objectDb.type == ObjectType.Mark) {
    return { ...base, type: ObjectType.Mark, name: detailsDb.name };
  } else if (objectDb.type == ObjectType.Note) {
    return {
      ...base,
      type: ObjectType.Note,
      name: detailsDb.name,
      description: detailsDb.description,
    };
  } else if (objectDb.type == ObjectType.PdfAnnotation) {
    return {
      ...base,
      type: ObjectType.PdfAnnotation,
      name: detailsDb.name,
      width: detailsDb.width,
      height: detailsDb.height,
    };
  } else {
    throw new Error(`unknown object type ${objectDb.type}`);
  }
}

export interface SettingsDb {
  app: string;
  home: string;
}

export function newSettingsDb(settings: Settings): SettingsDb {
  return { app: JSON.stringify(settings.app), home: JSON.stringify(settings.home) };
}

export function newSettings(settingsDb: SettingsDb): Settings {
  return { app: JSON.parse(settingsDb.app), home: JSON.parse(settingsDb.home) };
}
