import { type Metadata, Parkhi } from "@mitikaIn/parkhi";
import { Level as ParkhiLevel, setHandler as setParkhiHandler } from "@mitikaIn/parkhi/logging";

import { Level, inject, setHandler, useLogger } from "@/logging";

import type { Request, Response } from "./common";

function parkhiHandler(level: ParkhiLevel, component: string, message: string) {
  let newLevel: Level;
  if (level == ParkhiLevel.Debug) newLevel = Level.Debug;
  else if (level == ParkhiLevel.Info) newLevel = Level.Info;
  else if (level == ParkhiLevel.Warn) newLevel = Level.Warn;
  else if (level == ParkhiLevel.Error) newLevel = Level.Error;
  else throw new Error(`unknown level ${level}`);

  inject(newLevel, component, message);
}

function transportHandler(level: Level, component: string, message: string) {
  const response: Response = { type: "log", level, component, message };
  postMessage(response);
}

setParkhiHandler(parkhiHandler);
setHandler(transportHandler);

const { error } = useLogger("parkhiWorker");

addEventListener("message", onMessage);

const ready: Response = { type: "ready" };
postMessage(ready);

async function parse(data: Uint8Array): Promise<Metadata | null> {
  const parkhi = new Parkhi();

  if (!(await parkhi.feed(data))) await parkhi.feed(null);

  return await parkhi.getMetadata();
}

async function onMessage(message: MessageEvent) {
  const request = message.data as Request;
  if (request.type != "parse") throw new Error(`unknown request ${request}`);

  const blob = request.blob;
  const data = new Uint8Array(await blob.arrayBuffer());

  let metadata = null;
  try {
    metadata = await parse(data);
  } catch (e) {
    const message = e instanceof Error ? e.message : `${e}`;
    error(`failed to get metadata due to error ${message}`);
  }

  const done: Response = { type: "done", metadata };

  postMessage(done);
}
