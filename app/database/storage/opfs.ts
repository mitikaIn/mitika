import { type Storage } from "./storage";

function isNotFoundError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return error.name == "NotFoundError";
}

async function resolve(
  root: FileSystemDirectoryHandle,
  path: string[],
): Promise<FileSystemDirectoryHandle | null>;
async function resolve(
  root: FileSystemDirectoryHandle,
  path: string[],
  create: true,
): Promise<FileSystemDirectoryHandle>;
async function resolve(
  root: FileSystemDirectoryHandle,
  path: string[],
  create: boolean = false,
): Promise<FileSystemDirectoryHandle | null> {
  let handle = root;
  try {
    for (const segment of path) handle = await handle.getDirectoryHandle(segment, { create });
  } catch (error) {
    if (isNotFoundError(error)) return null;
    else throw error;
  }
  return handle;
}

export class Opfs implements Storage {
  private root: FileSystemDirectoryHandle | null = null;

  private async getRoot(): Promise<FileSystemDirectoryHandle> {
    if (this.root) return this.root;

    this.root = await navigator.storage.getDirectory();

    return this.root;
  }

  async read(path: string[]): Promise<Blob | null> {
    const root = await this.getRoot();

    const fileName = path.pop();
    if (!fileName) throw new Error("path is empty");

    const dir = await resolve(root, path);
    if (!dir) return null;

    try {
      const file = await dir.getFileHandle(fileName);
      const blob = await file.getFile();
      return blob;
    } catch (error) {
      if (isNotFoundError(error)) return null;
      throw error;
    }
  }

  async write(path: string[], blob: Blob) {
    const root = await this.getRoot();

    const fileName = path.pop();
    if (!fileName) throw new Error("path is empty");

    const dir = await resolve(root, path, true);

    const file = await dir.getFileHandle(fileName, { create: true });
    const stream = await file.createWritable();
    await stream.write(blob);
    await stream.close();
  }

  async remove(path: string[]) {
    const root = await this.getRoot();

    const entry = path.pop();
    if (!entry) throw new Error("path is empty");

    const dir = await resolve(root, path);
    if (!dir) return;

    try {
      await dir.removeEntry(entry, { recursive: true });
    } catch (error) {
      if (isNotFoundError(error)) return;
      throw error;
    }
  }
}
