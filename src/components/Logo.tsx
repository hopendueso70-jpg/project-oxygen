import type { AppConfig } from "@/lib/engine/config";
import { fontPairs } from "@/lib/engine/design";

export const onColor = (hex: string) => { const n = parseInt(hex.slice(1), 16), l = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; return l > 0.62 ? "#0b0b0f" : "#ffffff"; };
export const logoPx = { sm: 28, md: 38, lg: 52 } as const;
export const shapeRadius = { none: "0", circle: "50%", rounded: "22%", square: "3px" } as const;

/** Resolved colours for the logo mark (also used when drawing the favicon). */
export function markColors(c: AppConfig, head: string) {
  const b = c.brand; const bg = b.logoBg || (b.logoMode === "text" || b.logoShape !== "none" ? c.brandColor : "");
  const fg = b.logoFg || (bg ? onColor(bg) : c.brandColor);
  const font = fontPairs[b.logoFont]?.head ?? head;
  return { bg, fg, font };
}

/** The logo mark: an uploaded picture (zoomed and moved as chosen) or a text mark. Renders nothing when no logo is set. */
export function Mark({ c, head, size, imageOverride }: { c: AppConfig; head: string; size?: number; imageOverride?: string }) {
  const b = c.brand; const px = size ?? logoPx[b.logoSize];
  const img = imageOverride ?? c.images.logo;
  if (b.logoMode === "none" || (b.logoMode === "image" && !img) || (b.logoMode === "text" && !b.logoText.trim())) return null;
  const { bg, fg, font } = markColors(c, head);
  const box: React.CSSProperties = { width: px, height: px, borderRadius: shapeRadius[b.logoShape], background: bg || "transparent", overflow: "hidden", display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "none", position: "relative" };
  if (b.logoMode === "image") return <span aria-hidden style={box}><img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: b.logoShape === "none" ? "contain" : "cover", transform: `translate(${b.logoX}%, ${b.logoY}%) scale(${b.logoZoom})`, display: "block" }} /></span>;
  const t = b.logoText.trim(); const fs = px * (t.length <= 1 ? 0.58 : t.length === 2 ? 0.46 : t.length === 3 ? 0.36 : 0.26);
  return <span aria-hidden style={{ ...box, color: fg, fontFamily: font, fontWeight: 700, fontSize: fs, letterSpacing: "-0.02em", lineHeight: 1, whiteSpace: "nowrap" }}>{t}</span>;
}
