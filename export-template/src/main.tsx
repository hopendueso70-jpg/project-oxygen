__FONT_IMPORTS__
import { createRoot } from "react-dom/client";
import { Preview, type Submit } from "@/components/Preview";
import type { AppConfig } from "@/lib/engine/config";
import site from "./content/site.json";
import "./index.css";

// All content lives in src/content/site.json. Edit it, then rebuild.
const config = site as unknown as AppConfig;

// Enquiries, bookings and order requests are sent to Netlify Forms (form "oxygen-site" in index.html).
const send: Submit = async (kind, p) => {
  if (!import.meta.env.PROD) throw new Error("Forms start working once the site is deployed on Netlify.");
  const res = await fetch("/", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ "form-name": "oxygen-site", kind, name: p.name, contact: p.contact, message: p.message }).toString(),
  });
  if (!res.ok) throw new Error("Your message could not be sent. Please try again, or contact us directly.");
};

document.title = config.seo?.title?.trim() || config.businessName;
createRoot(document.getElementById("root")!).render(<Preview config={config} mode="public" credit={false} onSubmit={send} />);
