import type { AppConfig } from "./engine/config";

/** Design features that belong to Pro. Everything else, including a picture as the home background, is free. */
export function proFeaturesUsed(c: AppConfig): string[] {
  const d = c.design; const out: string[] = [];
  if (d.look) out.push("a Pro look");
  if (d.motion !== "off") out.push("motion effects");
  if (c.heroLayout === "spotlight") out.push("the Spotlight home top");
  if (d.items === "bento") out.push("Bento items");
  if (d.header === "floating") out.push("the floating header");
  if (d.order.some((k) => k === "ticker" || k === "cta")) out.push("Pro home sections");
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
    store: { shareLink: false, payOnDelivery: false, deliveryName: "", deliveryPhone: "", deliveryNote: "", banks: [] },
    items: c.items.map((i) => ({ ...i, diet: [] })),
    heroLayout: c.heroLayout === "spotlight" ? "split" : c.heroLayout,
    design: {
      ...d, look: "", motion: "off", items: d.items === "bento" ? "grid" : d.items, header: d.header === "floating" ? "bar" : d.header,
      order: d.order.filter((k) => k !== "ticker" && k !== "cta"),
    },
  };
}
