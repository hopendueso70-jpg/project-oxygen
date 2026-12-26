import type { AppConfig } from "./engine/config";

export const limits = (pro: boolean) => pro ? { items: 500, gallery: 250 } : { items: 100, gallery: 20 };

/** Design features that belong to Pro. Everything else, including a picture as the home background, is free. */
export function proFeaturesUsed(c: AppConfig): string[] {
  const d = c.design; const out: string[] = [];
  if (d.look) out.push("a Pro look");
  if (d.motion !== "off") out.push("motion effects");
  if (c.heroLayout === "spotlight") out.push("the Spotlight home top");
  if (d.items === "bento") out.push("Bento items");
  if (d.header === "floating") out.push("the floating header");
  if (d.header === "dropdown") out.push("the drop-down menu header");
  if (c.legal.privacy || c.legal.refund) out.push("Privacy and Refund pages");
  if (d.order.some((k) => k === "ticker" || k === "cta")) out.push("Pro home sections");
  if (c.items.length > 100) out.push("more than 100 items");
  if (c.gallery.length > 20) out.push("more than 20 gallery pictures");
  if (c.modules.includes("portfolio")) out.push("the portfolio page");
  if (c.orders.enabled) out.push("the order system");
  if (c.design.layout !== "classic") out.push(c.design.layout === "summit" ? "the Summit layout" : "the Orbit layout");
  const st = c.store;
  if (st.shareLink) out.push("Share store link");
  if (st.payOnDelivery) out.push("Pay on delivery");
  if (st.deliveryName || st.deliveryPhone) out.push("a delivery partner");
  if (st.banks.length) out.push("bank accounts");
  if (c.items.some((i) => i.diet.length)) out.push("dietary tags");
  return out;
}

/** The same app with every Pro design feature switched back to its free equivalent. Used when a free account downloads. */
export function withoutPro(c: AppConfig): AppConfig {
  const d = c.design;
  return {
    ...c,
    orders: { enabled: false, ownerId: "", siteKey: "" },
    modules: c.modules.filter((m) => m !== "portfolio").length ? c.modules.filter((m) => m !== "portfolio") : c.modules,
    legal: { privacy: "", refund: "" },
    portfolio: { folder: "", rate: "", rateNote: "", skills: [], videos: [] },
    gallery: c.gallery.slice(0, 20),
    store: { shareLink: false, payOnDelivery: false, deliveryName: "", deliveryPhone: "", deliveryNote: "", banks: [] },
    items: c.items.slice(0, 100).map((i) => ({ ...i, diet: [], model: "auto" as const, modelColor: "", modelAccent: "" })),
    heroLayout: c.heroLayout === "spotlight" ? "split" : c.heroLayout,
    design: {
      ...d, look: "", motion: "off", layout: "classic", items: d.items === "bento" ? "grid" : d.items, header: d.header === "floating" || d.header === "dropdown" ? "bar" : d.header, scene: "studio",
      order: d.order.filter((k) => k !== "ticker" && k !== "cta"),
    },
  };
}
