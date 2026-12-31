/** Works out what each item looks like on the 3D stage. No three.js in here, so it is cheap to import. */
import type { AppConfig } from "../config";
import type { ModelKind, StageItem } from "./models";

export const guessKind = (title: string, tag: string): ModelKind => {
  const t = `${title} ${tag}`.toLowerCase();
  if (/(shoe|sneaker|trainer|sandal|boot|heel|footwear|slipper|loafer|kicks)/.test(t)) return "shoe";
  if (/(bottle|oil|perfume|fragrance|juice|drink|water|wine|serum|lotion|spray|soda|beer|gin|syrup|sanitiser|sanitizer)/.test(t)) return "bottle";
  return "jar";
};
const hsl = (hex: string, dh: number, s = 0.62, l = 0.52) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex); const n = m ? parseInt(m[1], 16) : 0xc81e2d; const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0;
  if (mx !== mn) { const d = mx - mn; h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  const H = (((h + dh) % 360) + 360) % 360; const a = s * Math.min(l, 1 - l); const f = (k: number) => { const kk = (k + H / 30) % 12; const v = l - a * Math.max(-1, Math.min(kk - 3, 9 - kk, 1)); return Math.round(v * 255).toString(16).padStart(2, "0"); };
  return `#${f(0)}${f(8)}${f(4)}`;
};
export function stageItems(c: AppConfig, max = 8): StageItem[] {
  return c.items.slice(0, max).map((i, n) => {
    const image = c.images[`item-${i.id}`] ?? "";
    const kind: ModelKind = i.model !== "auto" ? i.model : image ? "cutout" : guessKind(i.title, i.tag);
    const color = i.modelColor || hsl(c.brandColor, n * 47);
    const accent = i.modelAccent || (kind === "shoe" ? "#1d1d22" : n % 2 ? "#d8d8dc" : "#c9a227");
    return { id: i.id, title: i.title || "Item", kind, color, accent, image, label: i.tag || c.businessName };
  });
}
