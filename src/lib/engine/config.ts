import { z } from "zod";
import { menuSides, modelKinds, sceneIds, allSections, faqLayouts, galleryLayouts, headerStyles, heroLayouts, homeSections, itemLayouts, looks, motionLevels, reviewLayouts, siteLayouts } from "./design";

/** The contract between any generator (template builder, Claude) and the renderer. Version 1 configs are upgraded on read. */
export const moduleIds = ["catalogue","search","enquiries","bookings","orders","gallery","courses","appointments","tracking","events","testimonials","team","portfolio","contact"] as const;
export type ModuleId = (typeof moduleIds)[number];
export const themeIds = ["editorial", "bold", "midnight", "aurora"] as const;
export { heroLayouts };

/** A short looping background video for the Summit layout: kept in the app as a data address, or as a file in a downloaded site. */
export const MAX_VIDEO_CHARS = 7_000_000;
const safeVideo = z.string().max(MAX_VIDEO_CHARS).refine((u) => u === "" || /^\/media\/hero\.(mp4|webm)$/.test(u) || /^data:video\/(mp4|webm);base64,[A-Za-z0-9+/=]+$/.test(u), "Invalid video");
const safeImage = z.string().max(250_000).refine((u) => /^https:\/\/[^\s"'()<>\\]+$/.test(u) || /^\/images\/[A-Za-z0-9._-]+$/.test(u) || /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(u), "Invalid image");
const id = z.string().regex(/^[a-z0-9-]{1,24}$/);
const text = (n: number) => z.string().max(n);
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);

const design = z.object({
  palette: z.string().max(20).default(""), font: z.string().max(20).default(""),
  radius: z.enum(["", "sharp", "soft", "round"]).default(""), density: z.enum(["compact", "cozy", "airy"]).default("cozy"),
  items: z.enum(itemLayouts).default("grid"), gallery: z.enum(galleryLayouts).default("grid"), reviews: z.enum(reviewLayouts).default("cards"),
  faq: z.enum(faqLayouts).default("list"), header: z.enum(headerStyles).default("bar"),
  order: z.array(z.enum(allSections)).max(8).default([...homeSections]),
  look: z.enum(looks).default(""), layout: z.enum(siteLayouts).default("classic"), build: z.string().regex(/^[a-z]{0,12}$/).default(""), heroVideo: safeVideo.default(""), scene: z.enum(sceneIds).default("studio"), menuSide: z.enum(menuSides).default("right"), motion: z.enum(motionLevels).default("off"), heroDim: z.number().int().min(0).max(90).default(72), bgDim: z.number().int().min(0).max(90).default(55),
});
const brand = z.object({
  logoMode: z.enum(["none", "image", "text"]).default("none"), logoText: text(24).default(""), logoShape: z.enum(["none", "circle", "rounded", "square"]).default("rounded"),
  logoBg: z.union([hex, z.literal("")]).default(""), logoFg: z.union([hex, z.literal("")]).default(""), logoFont: z.string().max(20).default(""),
  logoZoom: z.number().min(1).max(3).default(1), logoX: z.number().min(-50).max(50).default(0), logoY: z.number().min(-50).max(50).default(0),
  logoSize: z.enum(["sm", "md", "lg"]).default("md"), showName: z.boolean().default(true), favicon: z.enum(["auto", "logo", "upload"]).default("auto"),
});
const contact = z.object({
  phone: z.string().regex(/^\+?[0-9 ()-]{0,24}$/).default(""), whatsappGreeting: text(200).default(""), whatsappCatalogue: text(300).default(""),
  instagram: text(200).default(""), facebook: text(200).default(""), tiktok: text(200).default(""), x: text(200).default(""),
  linkedin: text(200).default(""), telegram: text(200).default(""), youtube: text(200).default(""), mapUrl: text(500).default(""),
  float: z.enum(["auto", "whatsapp", "call", "email", "none"]).default("auto"),
});
const seo = z.object({ title: text(70).default(""), description: text(200).default(""), siteUrl: text(200).default("") });
const payments = z.object({
  paystack: text(120).default(""), paystackCurrency: z.enum(["NGN", "GHS", "ZAR", "KES", "USD"]).default("NGN"),
  paypal: text(120).default(""), paypalCurrency: z.enum(["USD", "EUR", "GBP", "CAD", "AUD"]).default("USD"), paypalRate: z.number().min(0.0001).max(10_000_000).default(1),
});
export const dietTags = ["Vegan", "Vegetarian", "Halal", "Gluten-free", "Dairy-free", "Nut-free", "Kosher", "Sugar-free"] as const;
const store = z.object({
  shareLink: z.boolean().default(false),
  payOnDelivery: z.boolean().default(false),
  deliveryName: text(80).default(""), deliveryPhone: z.string().regex(/^\+?[0-9 ()-]{0,24}$/).default(""), deliveryNote: text(200).default(""),
  banks: z.array(z.object({ id, bank: text(60), accountName: text(80), accountNumber: text(30) })).max(4).default([]),
});
const portfolio = z.object({
  folder: id.or(z.literal("")).default(""),
  rate: text(40).default(""), rateNote: text(160).default(""),
  skills: z.array(z.object({ id, name: text(50), level: text(30) })).max(30).default([]),
  videos: z.array(z.object({ id, title: text(80), url: text(300) })).max(12).default([]),
});
const pdfDoc = z.string().max(1_800_000).refine((u) => u === "" || /^data:application\/pdf;base64,[A-Za-z0-9+/=]+$/.test(u), "Invalid PDF").default("");
const legal = z.object({ privacy: text(5000).default(""), refund: text(5000).default(""), terms: text(5000).default(""), privacyPdf: pdfDoc, refundPdf: pdfDoc, termsPdf: pdfDoc, copyright: z.boolean().default(true) });
const orders = z.object({ enabled: z.boolean().default(false), ownerId: z.string().regex(/^[0-9a-f-]{36}$/i).or(z.literal("")).default(""), siteKey: id.or(z.literal("")).default("") });
const analytics = z.object({ kind: z.enum(["none", "umami", "ga4"]).default("none"), id: text(60).default("") });

const base = z.object({
  schemaVersion: z.literal(2),
  generator: z.enum(["template", "claude"]),
  businessName: z.string().max(120),
  category: z.string(),
  prompt: text(2000),
  tagline: text(160), about: text(1000), location: text(120), contactEmail: text(200),
  whatsapp: z.string().regex(/^\+?[0-9]{0,18}$/).default(""),
  hours: text(120).default(""),
  brandColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  cta: text(40),
  theme: z.enum(themeIds).default("editorial"),
  heroLayout: z.enum(heroLayouts).default("split"),
  heroPrompt: text(400).default(""),
  modules: z.array(z.enum(moduleIds)).min(1),
  items: z.array(z.object({ id, title: text(80), description: text(300), price: text(40), tag: text(30), meta: text(60), imagePrompt: text(300).default(""), sample: z.boolean().default(false), diet: z.array(z.enum(dietTags)).max(8).default([]), model: z.enum(modelKinds).default("auto"), modelColor: z.union([hex, z.literal("")]).default(""), modelAccent: z.union([hex, z.literal("")]).default("") })).max(500).default([]),
  gallery: z.array(z.object({ id, caption: text(80), imagePrompt: text(300).default("") })).max(250).default([]),
  faqs: z.array(z.object({ id, q: text(120), a: text(400) })).max(8).default([]),
  stats: z.array(z.object({ id, label: text(30), value: text(20) })).max(4).default([]),
  testimonials: z.array(z.object({ id, quote: text(300), author: text(60) })).max(6).default([]),
  team: z.array(z.object({ id, name: text(60), role: text(60) })).max(8).default([]),
  design: design.prefault({}), brand: brand.prefault({}), contact: contact.prefault({}), seo: seo.prefault({}), analytics: analytics.prefault({}), payments: payments.prefault({}), store: store.prefault({}), portfolio: portfolio.prefault({}), legal: legal.prefault({}), orders: orders.prefault({}), trackingSheet: text(600).default(""),
  currency: text(6).default(""),
  labels: z.record(z.string().regex(/^[a-zA-Z0-9-]{1,24}$/), z.string().max(120)).default({}).refine((r) => Object.keys(r).length <= 60, "Too many labels"),
  images: z.record(z.string().max(40), safeImage).default({}).refine((r) => Object.keys(r).length <= 800, "Too many images"),
});
export const appConfigSchema = z.preprocess((raw) => {
  if (!raw || typeof raw !== "object") return raw;
  const r = raw as Record<string, unknown>;
  return { ...r, schemaVersion: r.schemaVersion === 1 ? 2 : r.schemaVersion, generator: r.generator === "demo-rules" ? "template" : r.generator };
}, base);
export type AppConfig = z.infer<typeof base>;
export type Item = AppConfig["items"][number];
export const newId = () => Math.random().toString(36).slice(2, 10);

/** Plain-language reason a configuration cannot be saved, or "" when it is fine. */
export function whyInvalid(c: unknown): string {
  const r = appConfigSchema.safeParse(c); if (r.success) return "";
  const i = r.error.issues[0]; const k = String(i.path[0] ?? "");
  if (k === "images") return "One of your pictures is too large or not a supported picture. Remove it and upload a smaller one.";
  return `“${i.path.join(" › ") || "a field"}” has a value that is not allowed (${i.message}).`;
}
