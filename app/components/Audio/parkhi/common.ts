import { type Metadata } from "@mitikaIn/parkhi";

import { type Level } from "@/logging";

export type Request = { type: "parse"; blob: Blob };

export type Response =
  | { type: "ready" }
  | { type: "log"; level: Level; component: string; message: string }
  | { type: "done"; metadata: Metadata | null };
