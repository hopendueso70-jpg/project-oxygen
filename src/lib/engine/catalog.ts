import type { ModuleId } from "./config";

export const modules: Record<ModuleId, { label: string; blurb: string; empty: string }> = {
  catalogue: { label: "Browse", blurb: "Search, filter, compare and view details.", empty: "Add items in the editor to fill this page." },
  search: { label: "Search", blurb: "Find by keyword, type or location.", empty: "" },
  enquiries: { label: "Enquiries", blurb: "Visitors send questions straight to you.", empty: "" },
  bookings: { label: "Bookings", blurb: "Customers request dates and times.", empty: "" },
  orders: { label: "Orders", blurb: "Build a basket and send an order request.", empty: "" },
  gallery: { label: "Gallery", blurb: "Photos of your work and premises.", empty: "Add gallery pictures in the editor." },
  courses: { label: "Courses", blurb: "Programmes and applications.", empty: "Add courses as items in the editor." },
  appointments: { label: "Appointments", blurb: "Schedule visits with your team.", empty: "" },
  tracking: { label: "Tracking", blurb: "Customers look up a delivery.", empty: "" },
  events: { label: "Events", blurb: "Announce shows and take sign-ups.", empty: "Add events as items in the editor." },
  testimonials: { label: "Reviews", blurb: "Real feedback from your customers.", empty: "Only reviews you add yourself are shown." },
  team: { label: "Team", blurb: "The people behind the business.", empty: "Add your team in the editor." },
  portfolio: { label: "Skills and videos", blurb: "What you do, what you charge, and your work in motion.", empty: "Add skills and videos in the editor." },
  contact: { label: "Contact", blurb: "Where to find and reach you.", empty: "" },
};

export const themes = {
  editorial: { name: "Editorial", dark: false, bg: "#faf8f5", fg: "#1a1612", mut: "#6b6358", card: "#ffffff", line: "#e6e0d6", r: "6px", head: '"Fraunces Variable", Georgia, serif', body: '"Instrument Sans Variable", system-ui, sans-serif', hw: 600, ls: "-0.015em" },
  bold: { name: "Bold", dark: false, bg: "#ffffff", fg: "#0b0b0f", mut: "#55555f", card: "#f3f3f6", line: "#e2e2e8", r: "18px", head: '"Space Grotesk Variable", system-ui, sans-serif', body: '"Instrument Sans Variable", system-ui, sans-serif', hw: 700, ls: "-0.03em" },
  midnight: { name: "Midnight", dark: true, bg: "#0a0e18", fg: "#eef1fb", mut: "#97a0ba", card: "#121829", line: "#222b44", r: "16px", head: '"Instrument Sans Variable", system-ui, sans-serif', body: '"Instrument Sans Variable", system-ui, sans-serif', hw: 650, ls: "-0.02em" },
  aurora: { name: "Aurora", dark: false, bg: "#f3f6fb", fg: "#101828", mut: "#5b667a", card: "#ffffff", line: "#dfe5f0", r: "24px", head: '"Manrope Variable", system-ui, sans-serif', body: '"Manrope Variable", system-ui, sans-serif', hw: 800, ls: "-0.025em" },
} as const;

type Cat = { name: string; modules: ModuleId[]; cta: string; tagline: string; color: string; theme: keyof typeof themes; hero: "split" | "full" | "centered"; style: string; itemsLabel: string; items: [string, string, string][]; gallery: string[]; motif: string };
export const categories: Record<string, Cat> = {
  "construction-real-estate": { name: "Construction and real estate", modules: ["catalogue","gallery","enquiries","contact"], cta: "Send an enquiry", tagline: "Find the right property and build with confidence", color: "#1d4ed8", theme: "bold", hero: "full", motif: "skyline", itemsLabel: "Available listings",
    style: "architectural photography, modern residential estate, golden hour, wide angle", items: [["Residential plot", "Serviced land for a family home. Replace with your real listing details.", "Land"], ["Mini estate lot", "A plot inside a planned estate. Replace with your real listing details.", "Land"], ["Commercial land", "Frontage suited to shops or offices. Replace with your real listing details.", "Commercial"], ["Detached duplex", "A finished home for sale or rent. Replace with your real listing details.", "Homes"]], gallery: ["Completed project", "Site in progress", "Estate entrance", "Interior finish"] },
  "retail-ecommerce": { name: "Retail and e-commerce", modules: ["catalogue","orders","testimonials","contact"], cta: "Start an order", tagline: "Shop our range", color: "#7c3aed", theme: "aurora", hero: "split", motif: "shapes", itemsLabel: "Products",
    style: "clean product photography, soft studio light, minimal styling", items: [["Featured product", "Describe the product and what makes it good.", "New"], ["Best seller", "Describe the product and what makes it good.", "Popular"], ["Everyday essential", "Describe the product and what makes it good.", "Essentials"], ["Gift pick", "Describe the product and what makes it good.", "Gifts"]], gallery: ["Our shelves", "Behind the counter", "Packaging", "Customer favourites"] },
  hospitality: { name: "Hospitality", modules: ["catalogue","bookings","gallery","testimonials","contact"], cta: "Request a booking", tagline: "Your stay and your table, arranged", color: "#b45309", theme: "editorial", hero: "full", motif: "arches", itemsLabel: "Rooms and menu",
    style: "warm hospitality photography, inviting interior, natural light", items: [["Standard room", "Describe the room, bed and facilities.", "Rooms"], ["Suite", "Describe the room, bed and facilities.", "Rooms"], ["Signature dish", "Describe the dish and ingredients.", "Menu"], ["Private dining", "Describe the space and group size.", "Dining"]], gallery: ["Lobby", "Dining room", "Guest room", "Outdoor area"] },
  education: { name: "Education", modules: ["courses","events","team","enquiries","contact"], cta: "Apply or enquire", tagline: "Learning that moves you forward", color: "#0f766e", theme: "aurora", hero: "split", motif: "arcs", itemsLabel: "Courses",
    style: "bright classroom photography, students learning together, natural light", items: [["Foundation course", "Describe who it is for and what they will learn.", "Course"], ["Professional certificate", "Describe who it is for and what they will learn.", "Course"], ["Weekend workshop", "Describe who it is for and what they will learn.", "Workshop"], ["Open day", "Add the date and what visitors can expect.", "Event"]], gallery: ["Classroom", "Library", "Workshop", "Graduation"] },
  healthcare: { name: "Healthcare", modules: ["catalogue","appointments","team","contact"], cta: "Request an appointment", tagline: "Care, scheduled around you", color: "#0369a1", theme: "aurora", hero: "split", motif: "crosses", itemsLabel: "Services",
    style: "calm clinic photography, clean bright interior, reassuring, no patients visible", items: [["General consultation", "Describe the service and who it is for.", "Clinic"], ["Diagnostics", "Describe the service and who it is for.", "Tests"], ["Follow-up visit", "Describe the service and who it is for.", "Clinic"]], gallery: ["Reception", "Consulting room", "Waiting area"] },
  "professional-services": { name: "Professional services", modules: ["catalogue","appointments","team","testimonials","contact"], cta: "Book a consultation", tagline: "Expert help when it matters", color: "#334155", theme: "editorial", hero: "centered", motif: "bars", itemsLabel: "Services",
    style: "modern office photography, calm and professional, natural light, no people", items: [["Initial consultation", "Describe what clients get from this service.", "Advice"], ["Ongoing support", "Describe what clients get from this service.", "Retainer"], ["Project work", "Describe what clients get from this service.", "Project"]], gallery: ["Our office", "Meeting room", "Workspace"] },
  entertainment: { name: "Entertainment", modules: ["events","gallery","bookings","contact"], cta: "Reserve a spot", tagline: "See what is on", color: "#db2777", theme: "midnight", hero: "full", motif: "rays", itemsLabel: "Upcoming",
    style: "cinematic concert and venue photography, stage lighting, atmospheric, no recognisable people", items: [["Opening night", "Add the date, venue and what to expect.", "Show"], ["Live session", "Add the date, venue and what to expect.", "Live"], ["Private hire", "Describe the venue and capacity.", "Venue"]], gallery: ["The stage", "The crowd", "Backstage", "Venue exterior"] },
  logistics: { name: "Logistics", modules: ["catalogue","tracking","enquiries","contact"], cta: "Request a quote", tagline: "Move it reliably", color: "#c2410c", theme: "bold", hero: "split", motif: "routes", itemsLabel: "Services",
    style: "documentary logistics photography, trucks and warehouse, daylight, no text", items: [["Same-day delivery", "Describe coverage area and limits.", "Delivery"], ["Freight", "Describe coverage area and limits.", "Freight"], ["Warehousing", "Describe capacity and location.", "Storage"]], gallery: ["Our fleet", "Warehouse", "Loading bay"] },
  "enterprise-summit": { name: "Enterprise (Summit)", modules: ["catalogue","gallery","testimonials","team","enquiries","contact"], cta: "Contact our team", tagline: "Engineering excellence, delivered at scale", color: "#d4202a", theme: "midnight", hero: "full", motif: "grid", itemsLabel: "Services",
    style: "aerial view of a large industrial construction site, cranes and barges, cinematic daylight, no text", items: [["Engineering and design", "Planning, design and project management from first sketch to handover.", "Service"], ["Construction and installation", "Safe, on-time delivery of large civil and industrial projects.", "Service"], ["Maintenance and support", "Long-term care for the assets we build and the ones you already own.", "Service"]], gallery: ["Site at dawn", "Our team at work", "Completed project"] },
  "orbit-showcase": { name: "3D product showcase (Orbit)", modules: ["catalogue","gallery","orders","enquiries","contact"], cta: "Shop the collection", tagline: "Made to be picked up", color: "#c81e2d", theme: "editorial", hero: "centered", motif: "rays", itemsLabel: "Collection",
    style: "single product on a clean pastel background, studio light, no text", items: [["First product", "Describe what makes it special in one line.", "New"], ["Second product", "Describe what makes it special in one line.", "Best seller"], ["Third product", "Describe what makes it special in one line.", "Classic"], ["Fourth product", "Describe what makes it special in one line.", "Limited"]], gallery: ["In the studio", "In your hands"] },
  "digital-portfolio": { name: "Digital portfolio", modules: ["catalogue","portfolio","gallery","enquiries","contact"], cta: "Hire me", tagline: "Work you can see, skills you can trust", color: "#6366f1", theme: "midnight", hero: "full", motif: "rays", itemsLabel: "Projects",
    style: "creative studio desk, dark moody lighting, screens and sketches, no text", items: [["Featured project", "Describe the problem, what you did and the result.", "Project"], ["Client work", "Describe the problem, what you did and the result.", "Client"], ["Personal project", "Describe what you made and why.", "Personal"]], gallery: ["Behind the scenes", "Finished work"] },
};

export const swatches = ["#1d4ed8", "#7c3aed", "#0f766e", "#b45309", "#be123c", "#334155", "#c2410c", "#0369a1"];
export const NO_FAKE = "no text, no logos, no watermarks, no recognisable people";
export function imagePromptFor(category: string, subject: string, business: string) {
  const c = categories[category];
  return `${subject} for ${business}. ${c?.style ?? "professional photography"}. ${NO_FAKE}`;
}

/** Categories everyone can use. The rest open with Pro. Apps already made in any category keep working. */
export const proOnlyNote = "Digital portfolio is Pro.";
export const freeCategories = ["construction-real-estate", "retail-ecommerce", "education", "professional-services", "logistics"] as const;
export const isFreeCategory = (k: string) => (freeCategories as readonly string[]).includes(k);
