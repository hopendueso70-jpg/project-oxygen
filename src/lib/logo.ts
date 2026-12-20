import type { AppConfig } from "@/lib/engine/config";
import { resolveTheme } from "@/lib/engine/design";
import { markColors, shapeRadius } from "@/components/Logo";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Simple letter favicon used when no logo has been set. */
export function autoFaviconSvg(c: AppConfig) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${c.brandColor}"/><text x="32" y="43" font-size="34" font-family="Georgia,serif" font-weight="700" text-anchor="middle" fill="#fff">${esc(c.businessName.trim().charAt(0).toUpperCase() || "O")}</text></svg>\n`;
}

const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("image")); i.src = src; });
const radiusPx = (shape: keyof typeof shapeRadius, s: number) => shape === "circle" ? s / 2 : shape === "rounded" ? s * 0.22 : shape === "square" ? s * 0.03 : 0;

/** Draws the logo (or an uploaded favicon picture) as a square PNG. Returns null when there is nothing to draw. */
export async function renderIconPng(c: AppConfig, size: number, source: "logo" | "favicon" = "logo"): Promise<Uint8Array | null> {
  if (typeof document === "undefined") return null;
  const b = c.brand; const { head } = resolveTheme(c); const { bg, fg, font } = markColors(c, head);
  const cv = document.createElement("canvas"); cv.width = cv.height = size; const g = cv.getContext("2d"); if (!g) return null;
  const shape = source === "favicon" ? "rounded" : b.logoShape; const r = radiusPx(shape, size);
  g.beginPath(); g.roundRect(0, 0, size, size, r); g.clip();
  const fill = source === "favicon" ? "" : bg; if (fill) { g.fillStyle = fill; g.fillRect(0, 0, size, size); }
  try {
    if (source === "favicon" || b.logoMode === "image") {
      const src = source === "favicon" ? c.images.favicon : c.images.logo; if (!src) return null;
      const im = await load(src); const z = source === "favicon" ? 1 : b.logoZoom; const ox = source === "favicon" ? 0 : b.logoX; const oy = source === "favicon" ? 0 : b.logoY;
      const k = (shape === "none" && source === "logo" ? Math.min : Math.max)(size / im.width, size / im.height) * z;
      const w = im.width * k, h = im.height * k; g.drawImage(im, size / 2 - w / 2 + (ox / 100) * size, size / 2 - h / 2 + (oy / 100) * size, w, h);
    } else if (b.logoMode === "text" && b.logoText.trim()) {
      const t = b.logoText.trim(); const fs = size * (t.length <= 1 ? 0.58 : t.length === 2 ? 0.46 : t.length === 3 ? 0.36 : 0.26);
      try { await document.fonts.load(`700 ${Math.round(fs)}px ${font}`, t); } catch {}
      g.fillStyle = fg; g.font = `700 ${fs}px ${font.replace(/"/g, "'")}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, size / 2, size / 2 + fs * 0.04);
    } else return null;
  } catch { return null; }
  const blob: Blob | null = await new Promise((res) => cv.toBlob(res, "image/png"));
  return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
}
