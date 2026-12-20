import type { AppConfig } from "./config";

/** Only https links are ever produced. A handle such as @name is expanded for the chosen network. */
export function safeUrl(v: string, base?: string): string {
  const s = v.trim(); if (!s) return "";
  if (/^https:\/\/[^\s]+$/i.test(s)) return s;
  if (/^[a-z][a-z0-9+.-]*:/i.test(s) || /\s/.test(s)) return "";
  if (/^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+\/?[^\s]*$/i.test(s)) return `https://${s}`;
  if (base) { const h = s.replace(/^@/, ""); if (/^[A-Za-z0-9._-]{1,60}$/.test(h)) return base + h; }
  return "";
}
export const digits = (s: string) => s.replace(/\D/g, "");

export type ContactLink = { key: string; label: string; href: string; text: string };

export function contactLinks(c: AppConfig): ContactLink[] {
  const k = c.contact; const out: ContactLink[] = []; const wa = digits(c.whatsapp);
  if (wa.length >= 7) out.push({ key: "whatsapp", label: "WhatsApp", href: `https://wa.me/${wa}${k.whatsappGreeting ? `?text=${encodeURIComponent(k.whatsappGreeting)}` : ""}`, text: `+${wa}` });
  const cat = safeUrl(k.whatsappCatalogue); if (cat) out.push({ key: "catalogue", label: "WhatsApp catalogue", href: cat, text: "View on WhatsApp" });
  const ph = digits(k.phone); if (ph.length >= 5) out.push({ key: "phone", label: "Phone", href: `tel:${k.phone.trim().startsWith("+") ? "+" : ""}${ph}`, text: k.phone.trim() });
  if (c.contactEmail.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.contactEmail.trim())) out.push({ key: "email", label: "Email", href: `mailto:${c.contactEmail.trim()}`, text: c.contactEmail.trim() });
  const nets: [keyof typeof k, string, string][] = [["instagram", "Instagram", "https://instagram.com/"], ["facebook", "Facebook", "https://facebook.com/"], ["tiktok", "TikTok", "https://tiktok.com/@"], ["x", "X", "https://x.com/"], ["linkedin", "LinkedIn", "https://linkedin.com/company/"], ["telegram", "Telegram", "https://t.me/"], ["youtube", "YouTube", "https://youtube.com/@"]];
  for (const [key, label, base] of nets) { const u = safeUrl(String(k[key]), base); if (u) out.push({ key, label, href: u, text: u.replace(/^https:\/\/(www\.)?/, "") }); }
  const map = safeUrl(k.mapUrl); if (map) out.push({ key: "map", label: "Map", href: map, text: "Open map" });
  return out;
}

/** The round button that stays on screen: WhatsApp when a number is set, otherwise call or email. */
export function floatingLink(c: AppConfig): ContactLink | null {
  const links = contactLinks(c); const f = c.contact.float; if (f === "none") return null;
  const by = (k: string) => links.find((l) => l.key === k) ?? null;
  if (f === "auto") return by("whatsapp") ?? by("phone") ?? null;
  return by(f);
}

const numeric = /^[\d,.\s]+$/;
/** A price typed as a plain number gets the business currency. Anything else (From 5,000, Free, 10k) is shown as typed. */
export function fmtPrice(price: string, currency: string): string {
  const p = price.trim(); if (!p || !numeric.test(p) || !currency) return p;
  const n = parseFloat(p.replace(/,/g, "").replace(/\s/g, "")); if (!Number.isFinite(n)) return p;
  return `${currency}${n.toLocaleString("en", { maximumFractionDigits: 2 })}`;
}

export function analyticsSnippet(a: AppConfig["analytics"]): string {
  const id = a.id.trim();
  if (a.kind === "umami" && /^[0-9a-f-]{36}$/i.test(id)) return `<script defer src="https://cloud.umami.is/script.js" data-website-id="${id}"></script>`;
  if (a.kind === "ga4" && /^G-[A-Z0-9]{4,14}$/.test(id)) return `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>\n    <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}');</script>`;
  return "";
}

/** Only a Paystack PUBLIC key (pk_...) is ever used. A secret key (sk_...) must never be placed in a website. */
export const paystackKey = (c: AppConfig) => (/^pk_(test|live)_[A-Za-z0-9]{8,100}$/.test(c.payments.paystack.trim()) ? c.payments.paystack.trim() : "");
export const paypalId = (c: AppConfig) => (/^[A-Za-z0-9_-]{20,140}$/.test(c.payments.paypal.trim()) ? c.payments.paypal.trim() : "");
export const trackingUrl = (c: AppConfig) => { const u = c.trackingSheet.trim(); return /^https:\/\/docs\.google\.com\/spreadsheets\/[^\s]+$/.test(u) && /output=csv/.test(u) ? u : ""; };

/** Reads a published Google Sheet (CSV) and finds one tracking number. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cell = ""; let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true; else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
export function findTracking(rows: string[][], code: string): { status: string; details: string } | null {
  const k = code.trim().toLowerCase(); if (!k) return null;
  const r = rows.find((x) => (x[0] ?? "").trim().toLowerCase() === k); return r ? { status: (r[1] ?? "").trim(), details: (r[2] ?? "").trim() } : null;
}
