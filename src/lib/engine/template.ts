import { appConfigSchema, moduleIds, newId, type AppConfig, type ModuleId } from "./config";
import { categories, imagePromptFor } from "./catalog";
import { pickDesign } from "./design";

const keywords: [RegExp, ModuleId][] = [
  [/search|filter|compare|location/i, "search"], [/enquir|inquir|quote/i, "enquiries"],
  [/book|reserv/i, "bookings"], [/order|cart|shop|sell|buy/i, "orders"],
  [/image|photo|gallery|portfolio/i, "gallery"], [/course|class|student/i, "courses"],
  [/appointment|consult/i, "appointments"], [/track|shipment|deliver/i, "tracking"],
  [/event|ticket|show/i, "events"], [/review|testimonial/i, "testimonials"],
  [/team|staff|doctor|teacher/i, "team"], [/browse|catalog|list|product|service|land|propert|menu|room/i, "catalogue"],
];
export type BuildInput = { businessName: string; category: string; prompt: string; location: string; contactEmail: string; whatsapp?: string; phone?: string };

/** Template builder: category template plus keyword matching. No AI model is called. */
export function generateFromTemplate(input: BuildInput): AppConfig {
  const t = categories[input.category]; const name = input.businessName.trim();
  const look = pickDesign(`${name}|${input.prompt}`, input.category);
  const picked = new Set<ModuleId>([...t.modules, ...keywords.filter(([r]) => r.test(input.prompt)).map(([, m]) => m)]);
  return appConfigSchema.parse({
    schemaVersion: 2, generator: "template", businessName: name, category: input.category, prompt: input.prompt.trim(),
    tagline: t.tagline, about: `${name} works in ${t.name.toLowerCase()}${input.location ? ` and serves ${input.location}` : ""}. Replace this text with your own story.`,
    location: input.location.trim(), contactEmail: input.contactEmail.trim(), brandColor: look.brandColor, cta: t.cta,
    theme: t.theme, heroLayout: look.heroLayout, design: look.design, currency: "₦",
    whatsapp: (input.whatsapp ?? "").replace(/[^\d+]/g, ""), contact: { phone: (input.phone ?? "").trim() },
    brand: { logoMode: "text", logoText: name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase(), logoShape: "rounded" }, heroPrompt: imagePromptFor(input.category, "Wide hero image", name),
    modules: moduleIds.filter((m) => picked.has(m)),
    items: t.items.map(([title, description, tag]) => ({ id: newId(), title, description, price: "", tag, meta: input.location.trim(), imagePrompt: imagePromptFor(input.category, title, name), sample: true })),
    gallery: t.gallery.map((caption) => ({ id: newId(), caption, imagePrompt: imagePromptFor(input.category, caption, name) })),
    faqs: [{ id: newId(), q: "How do I get in touch?", a: "Use the form on this site and the team will reply to your contact details." }, { id: newId(), q: "How quickly will I hear back?", a: "Replace this with your real response time." }],
  });
}
