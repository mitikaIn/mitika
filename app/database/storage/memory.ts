import { type Storage } from "./storage";

interface File {
  type: "file";
  blob: Blob;
}

interface Directory {
  type: "directory";
  nodes: Record<string, Directory | File>;
}

function resolve(root: Directory, path: string[]): Directory | null;
function resolve(root: Directory, path: string[], create: true): Directory;
function resolve(root: Directory, path: string[], create: boolean = false): Directory | null {
  let dir = root;
  for (const segment of path) {
    const node = dir.nodes[segment];
    if (!node) {
      if (!create) return null;
      dir.nodes[segment] = { type: "directory", nodes: {} };
      dir = dir.nodes[segment];
    } else if (node.type != "directory") {
      throw new Error(`${segment} is not a directory`);
    } else {
      dir = node;
    }
  }

  return dir;
}

export class Memory implements Storage {
  private root: Directory = { type: "directory", nodes: {} };

  async read(path: string[]): Promise<Blob | null> {
    const fileName = path.pop();
    if (!fileName) throw new Error("path is empty");

    const dir = resolve(this.root, path);
    if (!dir) return null;

    const node = dir.nodes[fileName];
    if (!node) return null;

    if (node.type == "directory") throw new Error(`${fileName} is a directory`);

    return node.blob;
  }

  async write(path: string[], blob: Blob) {
    const fileName = path.pop();
    if (!fileName) throw new Error("path is empty");

    const dir = resolve(this.root, path, true);
    dir.nodes[fileName] = { type: "file", blob };
  }

  async remove(path: string[]) {
    const nodeName = path.pop();
    if (!nodeName) throw new Error("path is empty");

    const dir = resolve(this.root, path);
    if (!dir) return;

    delete dir.nodes[nodeName];
  }
}
