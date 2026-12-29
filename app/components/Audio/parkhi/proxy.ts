import { type Metadata } from "@mitikaIn/parkhi";

import { inject } from "@/logging";

import type { Request, Response } from "./common";

export class Proxy {
  private worker: Worker;
  private readyPromise = Promise.withResolvers<void>();
  private donePromise = Promise.withResolvers<Metadata | null>();

  constructor() {
    this.worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    this.worker.addEventListener("message", (message) => this.onMessage(message));
    this.worker.addEventListener("error", (error) => this.onError(error));
  }

  private async onMessage(message: MessageEvent) {
    const response = message.data as Response;

    if (response.type == "ready") {
      this.readyPromise.resolve();
    } else if (response.type == "log") {
      inject(response.level, response.component, response.message);
    } else if (response.type == "done") {
      this.donePromise.resolve(response.metadata);
    } else {
      throw new Error(`unknown response ${response}`);
    }
  }

  private onError(error: any) {
    throw error;
  }

  async parse(blob: Blob): Promise<Metadata | null> {
    await this.readyPromise.promise;

    const request: Request = { type: "parse", blob };
    this.worker.postMessage(request);

    const metadata = await this.donePromise.promise;

    this.worker.terminate();

    return metadata;
  }
}
