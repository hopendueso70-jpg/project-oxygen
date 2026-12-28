import { palettes } from "./engine/design";
import type { AppConfig } from "./engine/config";

const load = (src: string) => new Promise<HTMLImageElement | null>((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, lh: number, max: number) {
  const words = text.split(/\s+/); let line = ""; let n = 0;
  for (const word of words) { const t = line ? `${line} ${word}` : word; if (g.measureText(t).width > w && line) { g.fillText(line, x, y + n * lh); line = word; if (++n >= max) return n; } else line = t; }
  if (line && n < max) { g.fillText(line, x, y + n * lh); n++; } return n;
}
/** A 1080 x 1350 picture of the site's name, headline and look, ready to post on WhatsApp, Instagram or TikTok. */
export async function makeShareCard(c: AppConfig): Promise<Blob> {
  const W = 1080, H = 1350; const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d")!;
  const p = palettes[c.design.palette]; const bg = p?.bg ?? "#faf7f2", fg = p?.fg ?? "#1c1917"; const brand = c.brandColor;
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const hero = c.images.hero ? await load(c.images.hero) : null;
  const top = 760;
  if (hero) { const k = Math.max(W / hero.width, top / hero.height); g.drawImage(hero, (W - hero.width * k) / 2, (top - hero.height * k) / 2, hero.width * k, hero.height * k); }
  else { const gr = g.createLinearGradient(0, 0, W, top); gr.addColorStop(0, brand); gr.addColorStop(1, p?.dark ? "#000000" : "#ffffff"); g.fillStyle = gr; g.fillRect(0, 0, W, top); g.fillStyle = "rgba(255,255,255,.16)"; g.beginPath(); g.arc(W * .78, top * .3, 230, 0, 7); g.fill(); g.beginPath(); g.arc(W * .2, top * .8, 150, 0, 7); g.fill(); }
  const fade = g.createLinearGradient(0, top - 220, 0, top); fade.addColorStop(0, "rgba(0,0,0,0)"); fade.addColorStop(1, bg); g.fillStyle = fade; g.fillRect(0, top - 220, W, 221);
  const logo = c.images.logo ? await load(c.images.logo) : null; let nx = 80;
  if (logo) { g.save(); g.beginPath(); g.roundRect(80, 80, 110, 110, 24); g.clip(); g.fillStyle = "#fff"; g.fillRect(80, 80, 110, 110); g.drawImage(logo, 80, 80, 110, 110); g.restore(); nx = 214; }
  g.textBaseline = "top"; g.fillStyle = hero ? "#ffffff" : (p?.dark ? "#fff" : "#fff");
  g.font = "700 52px system-ui, sans-serif"; if (hero) { g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 16; } g.fillText(c.businessName.slice(0, 28), nx, 112); g.shadowBlur = 0;
  g.fillStyle = fg; g.font = "700 74px Georgia, serif"; const n = wrap(g, c.tagline, 80, top + 20, W - 160, 88, 3);
  const y = top + 20 + n * 88 + 40; g.font = "500 36px system-ui, sans-serif"; g.fillStyle = p?.mut ?? "#666";
  const meta = [c.location, c.hours].filter(Boolean).join("  ·  "); if (meta) g.fillText(meta.slice(0, 60), 80, y);
  const btnY = H - 190; g.fillStyle = brand; g.beginPath(); g.roundRect(80, btnY, W - 160, 110, 55); g.fill();
  const hex = brand.replace("#", ""); const lum = (parseInt(hex.slice(0, 2), 16) * .299 + parseInt(hex.slice(2, 4), 16) * .587 + parseInt(hex.slice(4, 6), 16) * .114);
  g.fillStyle = lum > 160 ? "#111" : "#fff"; g.font = "700 40px system-ui, sans-serif"; g.textAlign = "center"; g.fillText(c.cta.slice(0, 32) || "Visit us", W / 2, btnY + 34); g.textAlign = "left";
  return await new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error("The picture could not be made."))), "image/png"));
}
