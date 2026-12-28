import { categories, freeCategories } from "./engine/catalog";
import { fontIds, galleryLayouts, heroLayouts, itemLayouts, paletteIds, palettes, reviewLayouts, faqLayouts } from "./engine/design";
import type { AppConfig } from "./engine/config";

const any = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

/** A random new look. Free accounts only get free options, so nothing is lost when they download. */
export function surprise(c: AppConfig, pro: boolean): Partial<AppConfig> {
  const palette = any(paletteIds.filter((p) => p !== c.design.palette));
  const heroes = heroLayouts.filter((h) => pro || h !== "spotlight");
  const items = itemLayouts.filter((i) => pro || i !== "bento");
  const headers = (pro ? ["bar", "light", "centered", "floating", "dropdown"] : ["bar", "light", "centered"]) as AppConfig["design"]["header"][];
  return {
    brandColor: palettes[palette].accent,
    heroLayout: any(heroes),
    design: {
      ...c.design, palette, font: any(fontIds), radius: any(["sharp", "soft", "round"] as const), density: any(["compact", "cozy", "airy"] as const),
      items: any(items), gallery: any(galleryLayouts), reviews: any(reviewLayouts), faq: any(faqLayouts), header: any(headers),
    },
  };
}

const lead = ["Bright", "Prime", "Urban", "Golden", "Swift", "Royal", "Fresh", "True", "Bold", "Pure", "Grand", "Smart", "Nova", "Zen", "Peak"];
const tail: Record<string, string[]> = {
  "construction-real-estate": ["Homes", "Estates", "Builders", "Properties", "Realty", "Developments"],
  "retail-ecommerce": ["Store", "Market", "Shop", "Collective", "Goods", "Mart"],
  education: ["Academy", "Learning Hub", "School", "Institute", "Tutors", "Campus"],
  "professional-services": ["Consulting", "Partners", "Advisory", "Associates", "Solutions", "Group"],
  logistics: ["Logistics", "Movers", "Dispatch", "Freight", "Express", "Couriers"],
  hospitality: ["Kitchen", "Bistro", "Suites", "Lounge", "Table", "Hotel"],
  healthcare: ["Care", "Clinic", "Wellness", "Health Hub", "Pharmacy"],
  entertainment: ["Studios", "Live", "Events", "Productions", "Arena"],
};
/** Name ideas from the category, the place and the first words of the description. Nothing leaves the browser. */
export function suggestNames(category: string, prompt: string, location: string): string[] {
  const t = tail[category] ?? ["Co", "Studio", "Hub"]; const place = location.trim().split(/[,\s]+/)[0];
  const words = (prompt.match(/[A-Za-z]{5,}/g) ?? []).filter((w) => !/^(business|company|customers|website|browse|search|compare|prices|images|submit|enquiries|want|would|their)$/i.test(w));
  const catWords = (categories[category]?.name ?? "").toLowerCase(); const key0 = words.find((w) => !catWords.includes(w.toLowerCase())); const key = key0 ? key0[0].toUpperCase() + key0.slice(1).toLowerCase() : "";
  const out = new Set<string>();
  while (out.size < 5) {
    const r = Math.random();
    out.add(r < 0.4 ? `${any(lead)} ${any(t)}` : r < 0.7 && place ? `${place} ${any(t)}` : r < 0.85 && key ? `${key} ${any(t)}` : `${any(lead)}${any(["", " & Co"])} ${any(t)}`);
  }
  return [...out];
}

const hasPic = (c: AppConfig, slot: string) => !!c.images[slot];
/** How finished the site is, and the next thing worth doing. */
export function readiness(c: AppConfig): { pct: number; tip: string } {
  const cat = categories[c.category]; const generic = (s: string, d?: string) => !s.trim() || s === d;
  const checks: [boolean, string][] = [
    [!!c.businessName.trim(), "Add your business name"],
    [c.brand.logoMode !== "none" || hasPic(c, "logo"), "Add or design a logo"],
    [hasPic(c, "hero"), "Add a home picture"],
    [!generic(c.tagline, cat?.tagline), "Write your own headline"],
    [!/Replace this text/i.test(c.about) && c.about.trim().length > 30, "Write your own About text"],
    [c.items.length > 0 && c.items.every((i) => !i.sample), "Replace the sample items with your real ones"],
    [c.items.some((i) => hasPic(c, `item-${i.id}`)), "Add a picture to at least one item"],
    [!!(c.whatsapp.trim() || c.contact.phone || c.contactEmail.trim()), "Add a WhatsApp number, phone or email so customers can reach you"],
    [!!c.location.trim(), "Add your location"],
    [!!(c.contact.instagram || c.contact.facebook || c.contact.tiktok || c.contact.x || c.contact.linkedin || c.contact.youtube || c.contact.telegram), "Add a social media link"],
    [c.faqs.length > 0 || c.testimonials.length > 0, "Add a question and answer or a customer review"],
    [!!c.seo.description.trim(), "Write a search description so Google can describe your site"],
  ];
  const done = checks.filter(([ok]) => ok).length; const next = checks.find(([ok]) => !ok);
  return { pct: Math.round((done / checks.length) * 100), tip: next ? next[1] : "Everything is filled in. Download your site." };
}

/** The free category featured this week. It changes every Monday. */
export function categoryOfTheWeek(d = new Date()): string {
  const week = Math.floor((d.getTime() - Date.UTC(2026, 0, 5)) / (7 * 864e5));
  return freeCategories[((week % freeCategories.length) + freeCategories.length) % freeCategories.length];
}
