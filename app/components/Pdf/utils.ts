import { type Palette, PdfColorScheme, type Rgb, palette as wellKnownPalette } from "@/schema";

export function rgb(color: string): Rgb {
  const canvas = new OffscreenCanvas(1, 1);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("failed to get 2d context");

  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [red = 0, green = 0, blue = 0] = ctx.getImageData(0, 0, 1, 1).data;

  return { red, green, blue };
}

function themePalette(): Palette {
  const temp = document.createElement("div");
  temp.style.position = "absolute";
  temp.style.visibility = "hidden";
  temp.classList.add("text-base-content", "bg-base-200");
  const app = document.querySelector("[data-theme]")!;
  app.appendChild(temp);

  const style = window.getComputedStyle(temp);
  const foreground = rgb(style.color);
  const background = rgb(style.backgroundColor);

  temp.remove();

  return { foreground, background };
}

export function palette(colorScheme: PdfColorScheme): Palette {
  if (colorScheme == PdfColorScheme.Theme) return themePalette();
  else return wellKnownPalette(colorScheme);
}
