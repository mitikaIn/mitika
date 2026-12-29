export function title(fileName: string): string {
  const baseName = fileName.split(".").shift();
  if (!baseName) throw new Error(`unknown fileName ${fileName}`);

  let title = baseName.replaceAll(/-|_/g, " ");
  title = title
    .split(" ")
    .map((x) => x.slice(0, 1).toLocaleUpperCase() + x.slice(1))
    .join(" ");

  return title;
}

export async function sanitize(src: Blob, type: string = "image/png"): Promise<Blob> {
  const img = new Image();
  const { promise, resolve } = Promise.withResolvers();
  img.addEventListener("load", () => resolve(null));

  const srcUrl = URL.createObjectURL(src);
  img.src = srcUrl;
  await promise;

  const canvas = new OffscreenCanvas(img.width, img.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("unable to get 2D context");

  ctx.drawImage(img, 0, 0);
  const dst = await canvas.convertToBlob({ type });

  URL.revokeObjectURL(srcUrl);

  return dst;
}

export function debounce<T extends (...args: any[]) => any>(
  onTimeout: T,
  callback?: T,
  delay: number = 150,
): (...args: Parameters<T>) => void {
  let timeoutId = 0;
  return (...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId);
    if (callback) callback(...args);
    timeoutId = setTimeout(() => onTimeout(...args), delay);
  };
}
