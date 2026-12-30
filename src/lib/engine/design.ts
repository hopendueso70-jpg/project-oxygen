import { themes } from "./catalog";
import type { AppConfig } from "./config";

export type Palette = { name: string; dark: boolean; bg: string; fg: string; mut: string; card: string; line: string; accent: string };
export const palettes: Record<string, Palette> = {
  sand: { name: "Sand", dark: false, bg: "#faf7f2", fg: "#1c1917", mut: "#78716c", card: "#ffffff", line: "#e7e0d5", accent: "#b45309" },
  ocean: { name: "Ocean", dark: false, bg: "#f2f8fc", fg: "#0c1b2a", mut: "#5a6f82", card: "#ffffff", line: "#d9e6f0", accent: "#0369a1" },
  forest: { name: "Forest", dark: false, bg: "#f4f7f2", fg: "#14231a", mut: "#5d7064", card: "#ffffff", line: "#dce6d9", accent: "#166534" },
  rose: { name: "Rose", dark: false, bg: "#fff6f7", fg: "#2a1015", mut: "#7d5a60", card: "#ffffff", line: "#f3dde0", accent: "#be123c" },
  lilac: { name: "Lilac", dark: false, bg: "#f7f5ff", fg: "#1d1535", mut: "#6b6488", card: "#ffffff", line: "#e4def7", accent: "#6d28d9" },
  paper: { name: "Paper", dark: false, bg: "#fffdf7", fg: "#111111", mut: "#666666", card: "#fbf7ea", line: "#eae2c8", accent: "#c2410c" },
  mono: { name: "Mono", dark: false, bg: "#ffffff", fg: "#111111", mut: "#6b7280", card: "#f5f5f5", line: "#e5e5e5", accent: "#111111" },
  noir: { name: "Noir", dark: true, bg: "#0c0c0e", fg: "#f4f4f5", mut: "#a1a1aa", card: "#17171a", line: "#2a2a30", accent: "#f59e0b" },
  deepsea: { name: "Deep sea", dark: true, bg: "#06161c", fg: "#e6f6f8", mut: "#8fb0b8", card: "#0d2630", line: "#1b3d49", accent: "#14b8a6" },
  plum: { name: "Plum", dark: true, bg: "#160c1c", fg: "#f6ecfa", mut: "#b49cc0", card: "#221430", line: "#3a2650", accent: "#d946ef" },
};
export const paletteIds = Object.keys(palettes);

export type FontPair = { name: string; head: string; body: string; hw: number; ls: string };
const V = (n: string) => `"${n} Variable", system-ui, sans-serif`;
const VS = (n: string) => `"${n} Variable", Georgia, serif`;
export const fontPairs: Record<string, FontPair> = {
  editorial: { name: "Editorial serif", head: VS("Fraunces"), body: V("Instrument Sans"), hw: 600, ls: "-0.015em" },
  playfair: { name: "Classic serif", head: VS("Playfair Display"), body: V("DM Sans"), hw: 700, ls: "-0.01em" },
  lora: { name: "Warm serif", head: VS("Lora"), body: V("DM Sans"), hw: 600, ls: "-0.005em" },
  grotesk: { name: "Grotesk", head: V("Space Grotesk"), body: V("Instrument Sans"), hw: 700, ls: "-0.03em" },
  modern: { name: "Modern", head: V("Manrope"), body: V("Manrope"), hw: 800, ls: "-0.025em" },
  outfit: { name: "Rounded", head: V("Outfit"), body: V("Outfit"), hw: 700, ls: "-0.02em" },
  dm: { name: "Friendly", head: V("DM Sans"), body: V("DM Sans"), hw: 700, ls: "-0.02em" },
  clean: { name: "Clean", head: V("Instrument Sans"), body: V("Instrument Sans"), hw: 650, ls: "-0.02em" },
};
export const fontIds = Object.keys(fontPairs);

export const radii = { sharp: "2px", soft: "10px", round: "26px" } as const;
export const densities = { compact: { gap: "10px", sec: "28px", pad: "20px" }, cozy: { gap: "16px", sec: "44px", pad: "28px" }, airy: { gap: "24px", sec: "76px", pad: "44px" } } as const;

export const heroLayouts = ["split", "reverse", "full", "centered", "minimal", "spotlight"] as const;
export const itemLayouts = ["grid", "list", "feature", "compact", "bento"] as const;
export const galleryLayouts = ["grid", "mosaic", "strip"] as const;
export const reviewLayouts = ["cards", "spotlight"] as const;
export const faqLayouts = ["list", "columns"] as const;
export const headerStyles = ["bar", "light", "centered", "floating", "dropdown"] as const;
export const homeSections = ["stats", "explore", "items", "gallery", "reviews", "faq"] as const;
/** Extra home sections that belong to Pro. They are never in a new app's default order. */
export const proSections = ["ticker", "cta"] as const;
export const allSections = [...homeSections, ...proSections] as const;
export type HomeSection = (typeof allSections)[number];
export const siteLayouts = ["classic", "summit", "orbit", "folio"] as const;
export const siteLayoutLabels: Record<(typeof siteLayouts)[number], string> = { classic: "Classic", summit: "Summit (full-screen enterprise)", orbit: "Orbit (3D floating motion)", folio: "Folio (portfolio, big type and picture backgrounds)" };
/** Build styles: different looks for the same website type. "" is the default one. Picking one resets palette, font and corners so the style shows in full. */
export type Skin = { label: string; dark?: boolean; bg?: string; fg?: string; mut?: string; card?: string; line?: string; r?: string; head?: string; hw?: number; ls?: string };
export const buildSkins: Record<string, Skin> = {
  blueprint: { label: "Blueprint (technical, mono labels)" },
  noir: { label: "Noir (black canvas, sharp, loud type)", dark: true, bg: "#0c0c0c", fg: "#f2f0ea", mut: "#a09d95", card: "#161616", line: "#2c2c2c", r: "2px", head: V("Space Grotesk"), hw: 700, ls: "-0.04em" },
  editorial: { label: "Editorial (warm paper, big serif)", bg: "#f4efe6", fg: "#14110d", mut: "#5d574d", card: "#fbf8f2", line: "#d8d0c2", r: "2px", head: VS("Fraunces"), hw: 500, ls: "-0.03em" },
  gallery: { label: "Gallery (dark, ivory serif, quiet)", dark: true, bg: "#0d0d11", fg: "#ebe2d2", mut: "#a39b8d", card: "#17171c", line: "#2b2b31", r: "0px", head: VS("Playfair Display"), hw: 500, ls: "-0.02em" },
  pop: { label: "Pop (bright, heavy black outlines)", bg: "#fffaf0", fg: "#000000", mut: "#3d3d3d", card: "#ffe7dc", line: "#000000", r: "14px", head: V("Outfit"), hw: 800, ls: "-0.035em" },
  warm: { label: "Warm studio (cream, serif, soft)", bg: "#f6f1e7", fg: "#16150f", mut: "#6b6a60", card: "#fffdf8", line: "#dad4c4", r: "8px", head: VS("Fraunces"), hw: 500, ls: "-0.02em" },
  craft: { label: "Hand-made (rounded, friendly, sage)", bg: "#f4efe3", fg: "#22302b", mut: "#5d6b64", card: "#ffffff", line: "#d9d6c6", r: "24px", head: VS("Lora"), hw: 600, ls: "-0.01em" },
  swiss: { label: "Swiss grid (sharp, hairlines)", bg: "#f5f4f1", fg: "#1c1c1c", mut: "#6a6a66", card: "#ffffff", line: "#1c1c1c", r: "0px", head: V("Space Grotesk"), hw: 600, ls: "-0.03em" },
  bold: { label: "Bold blocks (heavy headlines)", bg: "#ffffff", fg: "#0b0b0f", mut: "#4e4e58", card: "#f1f1f5", line: "#d9d9e2", r: "4px", head: V("Manrope"), hw: 800, ls: "-0.045em" },
  boutique: { label: "Boutique (ivory and forest, refined)", bg: "#f9f7f0", fg: "#26301f", mut: "#5d6a55", card: "#ffffff", line: "#d5dccb", r: "2px", head: VS("Playfair Display"), hw: 500, ls: "-0.015em" },
};
export const buildStyles: Record<string, string[]> = {
  classic: ["", "warm", "craft", "swiss", "bold", "boutique"],
  folio: ["", "blueprint", "noir", "editorial", "gallery", "pop"],
  orbit: ["", "noir", "gallery", "pop", "editorial", "boutique"],
  summit: ["", "noir", "editorial"],
};
export const buildDefaultLabel: Record<string, string> = { classic: "Standard", folio: "Folio (big type)", orbit: "Standard (light studio)", summit: "Standard (enterprise)" };
export const sceneIds = ["studio", "aurora", "sunset", "midnight", "mint"] as const;
export const sceneLabels: Record<(typeof sceneIds)[number], string> = { studio: "Studio light", aurora: "Aurora", sunset: "Sunset", midnight: "Midnight spotlight", mint: "Fresh mint" };
export const modelKinds = ["auto", "cutout", "jar", "bottle", "box", "shoe"] as const;
export const modelLabels: Record<(typeof modelKinds)[number], string> = { auto: "Automatic", cutout: "My picture, made 3D", jar: "Jar", bottle: "Bottle", box: "Box", shoe: "Sneaker" };
export const menuSides = ["left", "right"] as const;
export const looks = ["", "glass", "brutal", "aurora", "luxe"] as const;
export const lookLabels: Record<(typeof looks)[number], string> = { "": "Standard", glass: "Glass", brutal: "Neo-brutal", aurora: "Aurora glow", luxe: "Luxe minimal" };
export const motionLevels = ["off", "subtle", "lively"] as const;
export const motionLabels: Record<(typeof motionLevels)[number], string> = { off: "Off", subtle: "Subtle", lively: "Lively" };
export const homeSectionLabels: Record<HomeSection, string> = { stats: "Numbers", explore: "Page shortcuts", items: "Featured items", gallery: "Gallery", reviews: "Customer reviews", faq: "Questions and answers", ticker: "Scrolling ticker (Pro)", cta: "Call-to-action banner (Pro)" };
export const heroLabels: Record<(typeof heroLayouts)[number], string> = { split: "Picture right", reverse: "Picture left", full: "Picture as background", centered: "Centred", minimal: "Words only", spotlight: "Spotlight" };
export const itemLabels: Record<(typeof itemLayouts)[number], string> = { grid: "Grid", list: "List", feature: "Feature first", compact: "Compact", bento: "Bento boxes" };
export const galleryLabels: Record<(typeof galleryLayouts)[number], string> = { grid: "Square grid", mosaic: "Mosaic", strip: "Scrolling strip" };
export const headerLabels: Record<(typeof headerStyles)[number], string> = { bar: "Colour bar", light: "Light", centered: "Centred", floating: "Floating pill", dropdown: "Drop-down menu" };

export const currencies = ["₦", "$", "£", "€", "GH₵", "KSh", "R", "CFA"] as const;

/** Colours, fonts and spacing for a config: the style, overridden by palette, font pair, corners and spacing when chosen. */
export function resolveTheme(c: AppConfig) {
  const t = themes[c.theme] ?? themes.editorial; const d = c.design;
  const p = palettes[d.palette]; const f = fontPairs[d.font];
  const dens = densities[d.density] ?? densities.cozy; const k = buildSkins[d.build] ?? {};
  return {
    dark: p ? p.dark : k.dark ?? t.dark, bg: p?.bg ?? k.bg ?? t.bg, fg: p?.fg ?? k.fg ?? t.fg, mut: p?.mut ?? k.mut ?? t.mut, card: p?.card ?? k.card ?? t.card, line: p?.line ?? k.line ?? t.line,
    r: radii[d.radius as keyof typeof radii] ?? k.r ?? t.r, head: f?.head ?? k.head ?? t.head, body: f?.body ?? t.body, hw: f?.hw ?? k.hw ?? t.hw, ls: f?.ls ?? k.ls ?? t.ls,
    gap: dens.gap, sec: dens.sec, pad: dens.pad, plain: !!p || !!k.bg,
  };
}

/** Small stable hash so the same business always gets the same starting look. */
export function hashSeed(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

const pools: Record<string, { palettes: string[]; fonts: string[]; heroes: (typeof heroLayouts)[number][]; items: (typeof itemLayouts)[number][] }> = {
  "enterprise-summit": { palettes: ["noir", "ocean"], fonts: ["playfair"], heroes: ["full"], items: ["feature", "grid"] },
  "orbit-showcase": { palettes: ["rose", "paper"], fonts: ["editorial", "playfair"], heroes: ["centered"], items: ["grid"] },
  "construction-real-estate": { palettes: ["mono", "ocean", "noir", "sand"], fonts: ["grotesk", "modern", "clean"], heroes: ["full", "split", "minimal"], items: ["feature", "grid", "list"] },
  "retail-ecommerce": { palettes: ["lilac", "rose", "mono", "paper", "sand"], fonts: ["modern", "outfit", "dm", "grotesk"], heroes: ["split", "reverse", "centered"], items: ["grid", "feature", "compact"] },
  hospitality: { palettes: ["sand", "paper", "forest", "plum", "noir"], fonts: ["playfair", "lora", "editorial"], heroes: ["full", "reverse", "centered"], items: ["list", "grid", "feature"] },
  education: { palettes: ["ocean", "forest", "lilac", "sand"], fonts: ["modern", "dm", "clean", "outfit"], heroes: ["split", "reverse", "centered"], items: ["grid", "list", "compact"] },
  healthcare: { palettes: ["ocean", "forest", "mono", "lilac"], fonts: ["clean", "dm", "modern"], heroes: ["split", "reverse", "centered"], items: ["list", "grid", "compact"] },
  "professional-services": { palettes: ["mono", "paper", "ocean", "noir"], fonts: ["editorial", "playfair", "clean", "lora"], heroes: ["centered", "minimal", "split"], items: ["list", "compact", "grid"] },
  entertainment: { palettes: ["noir", "plum", "deepsea", "rose"], fonts: ["outfit", "grotesk", "modern"], heroes: ["full", "centered", "minimal"], items: ["feature", "grid", "list"] },
  logistics: { palettes: ["mono", "ocean", "noir", "paper"], fonts: ["grotesk", "clean", "modern"], heroes: ["split", "minimal", "full"], items: ["compact", "list", "grid"] },
};
const pick = <T,>(a: readonly T[], n: number) => a[n % a.length];

/** Picks a starting look from the business name and category, so different businesses do not end up looking alike. */
export function pickDesign(seed: string, category: string): Pick<AppConfig, "design" | "heroLayout" | "brandColor"> {
  const pool = pools[category] ?? pools["retail-ecommerce"]; const h = hashSeed(seed);
  const palette = pick(pool.palettes, h); const font = pick(pool.fonts, h >>> 3);
  return {
    brandColor: category === "enterprise-summit" ? "#d4202a" : category === "orbit-showcase" ? "#c81e2d" : palettes[palette].accent, heroLayout: pick(pool.heroes, h >>> 5),
    design: {
      palette, font, radius: pick(["sharp", "soft", "round"] as const, h >>> 7), density: pick(["cozy", "cozy", "airy", "compact"] as const, h >>> 9),
      items: pick(pool.items, h >>> 11), gallery: pick(galleryLayouts, h >>> 13), reviews: pick(reviewLayouts, h >>> 15), faq: pick(faqLayouts, h >>> 17),
      header: category === "orbit-showcase" ? "dropdown" : pick(["bar", "light", "centered"] as const, h >>> 19), order: [...homeSections], look: "", motion: "off", heroDim: 72, bgDim: 55, build: "", heroVideo: "", scene: category === "orbit-showcase" ? pick(["studio", "aurora", "sunset", "midnight", "mint"] as const, h >>> 21) : "studio", menuSide: "right", layout: category === "enterprise-summit" ? "summit" : category === "orbit-showcase" ? "orbit" : category === "digital-portfolio" ? "folio" : "classic",
    },
  };
}

/** Areas of the Folio home page that can have a picture background. The picture is stored in images["bg-<key>"]. */
export const folioAreas: [string, string][] = [["hero", "Top of the home page"], ["work", "Selected work"], ["about", "About me"], ["skills", "What I do"], ["reel", "Videos"], ["gallery", "Behind the work"], ["reviews", "Kind words"], ["contact", "Contact band"]];

/** Fixed words on the Folio home page. The owner can rewrite any of them; their version is saved in config.labels. */
const blueprintLabels: Record<string, string> = {
  bpRole: "[SYSTEM_01] Creative developer", bpWhere: "Remote / worldwide", bpWorkTag: "[SYSTEM_02] Selected work", bpWorkH: "Selected work, built to last.", bpAll: "All work ↗",
  bpCapTag: "[SYSTEM_03] Capabilities", bpCapH: "What I actually build.", bpCapP: "Every line below is something I do myself, from first sketch to final file.",
  bpProcTag: "[SYSTEM_04] Process", bpProcH: "Four steps, no surprises.",
  p1t: "Listen", p1n: "We talk through the goal, the audience and what success looks like.", p1w: "Week 1",
  p2t: "Shape", p2n: "I sketch the structure and show you the direction before building.", p2w: "Week 2",
  p3t: "Build", p3n: "I make it, share progress often and adjust as we go.", p3w: "Week 3",
  p4t: "Hand over", p4n: "You get the finished work, files and a short guide.", p4w: "Week 4",
  bpAboutTag: "[SYSTEM_05] The studio", bpNotesTag: "[SYSTEM_06] Field notes", bpEndTag: "[SYSTEM_END]", bpEndH: "Ready to start?",
  f1l: "For", f1v: "Founders and small teams", f2l: "Discipline", f2v: "Design and build", f3l: "Status", f3v: "Taking new projects",
};
export const folioLabels: Record<string, string> = { ...blueprintLabels, avail: "Available for new projects", seeWork: "See my work", work: "Selected work", viewProject: "View project →", aboutH: "About me", skillsH: "What I do", rates: "Rates", reel: "On screen", galH: "Behind the work", kind: "Kind words", contactH: "Let's make something great together.", contactP: "Tell me what you need. I reply fast." };
