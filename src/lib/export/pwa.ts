import { strToU8 } from "fflate";
import { resolveTheme } from "@/lib/engine/design";
import { safeUrl } from "@/lib/engine/links";
import { renderIconPng } from "@/lib/logo";
import type { AppConfig } from "@/lib/engine/config";
import type { ExportFile } from "./build";

/** Editor-only: phone-app (PWA) files and the Google Play launch kit. Never shipped inside exported sites. */

const toBlobUrl = (b: Uint8Array) => URL.createObjectURL(new Blob([b as BlobPart], { type: "image/png" }));
async function canvasPng(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void | Promise<void>): Promise<Uint8Array> {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d");
  if (!g) throw new Error("This browser cannot draw the app icons.");
  await draw(g);
  const blob: Blob | null = await new Promise((r) => cv.toBlob(r, "image/png"));
  if (!blob) throw new Error("The app icons could not be drawn.");
  return new Uint8Array(await blob.arrayBuffer());
}
const loadImg = (b: Uint8Array) => new Promise<HTMLImageElement>((res, rej) => { const u = toBlobUrl(b); const i = new Image(); i.onload = () => { URL.revokeObjectURL(u); res(i); }; i.onerror = () => rej(new Error("icon")); i.src = u; });

/** The square app icon: the logo or favicon when there is one, otherwise the first letter on the brand colour. */
export async function appIcon(c: AppConfig, size: number): Promise<Uint8Array> {
  const fav = c.brand.favicon;
  const own = (fav === "upload" ? await renderIconPng(c, size, "favicon") : null) ?? (await renderIconPng(c, size, "logo"));
  if (own) return own;
  const letter = ((c.brand.logoText || c.businessName).trim()[0] ?? "O").toUpperCase();
  return canvasPng(size, size, (g) => {
    g.fillStyle = c.brandColor; g.beginPath(); g.roundRect(0, 0, size, size, size * 0.22); g.fill();
    g.fillStyle = "#ffffff"; g.font = `700 ${size * 0.56}px system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(letter, size / 2, size / 2 + size * 0.03);
  });
}
/** Android crops "maskable" icons to a circle or squircle, so the picture sits inside the safe middle 62 percent on a solid colour. */
export async function maskableIcon(c: AppConfig, size: number): Promise<Uint8Array> {
  const base = await loadImg(await appIcon(c, 512));
  return canvasPng(size, size, (g) => { g.fillStyle = c.brandColor; g.fillRect(0, 0, size, size); const s = size * 0.62; g.drawImage(base, (size - s) / 2, (size - s) / 2, s, s); });
}
/** Play Store feature graphic, 1024 x 500. */
export async function featureGraphic(c: AppConfig): Promise<Uint8Array> {
  const icon = await loadImg(await appIcon(c, 256));
  return canvasPng(1024, 500, (g) => {
    const gr = g.createLinearGradient(0, 0, 1024, 500); gr.addColorStop(0, c.brandColor); gr.addColorStop(1, "#0b1020"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 500);
    g.drawImage(icon, 70, 122, 256, 256);
    g.fillStyle = "#ffffff"; g.textBaseline = "alphabetic"; g.font = "700 64px system-ui, sans-serif";
    const name = c.businessName.length > 22 ? c.businessName.slice(0, 21) + "…" : c.businessName; g.fillText(name, 370, 240, 600);
    g.font = "400 32px system-ui, sans-serif"; g.globalAlpha = 0.9; g.fillText((c.tagline || "").slice(0, 44), 370, 300, 600);
  });
}

export const SW_JS = `// Service worker made by Oxygen. It keeps your site opening when the phone is offline.
const CACHE = "site-v1";
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["/"])).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/.netlify")) return;
  e.respondWith(fetch(r).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(r, copy)); } return res; }).catch(() => caches.match(r).then((hit) => hit || (r.mode === "navigate" ? caches.match("/") : Response.error()))));
});
`;
export const SW_REGISTER = `<script>if("serviceWorker"in navigator)addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){})})</script>`;

export async function pwaFiles(c: AppConfig): Promise<{ files: [string, Uint8Array | string][]; head: string }> {
  const t = resolveTheme(c);
  const [i32, i180, i192, i512, m512] = await Promise.all([appIcon(c, 32), appIcon(c, 180), appIcon(c, 192), appIcon(c, 512), maskableIcon(c, 512)]);
  const manifest = {
    id: "/", name: c.businessName, short_name: c.businessName.slice(0, 12), description: (c.tagline || c.about).slice(0, 150),
    start_url: "/", scope: "/", display: "standalone", orientation: "portrait", theme_color: c.brandColor, background_color: t.bg,
    icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" }, { src: "/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
  };
  return {
    files: [["public/favicon-32.png", i32], ["public/apple-touch-icon.png", i180], ["public/icon-192.png", i192], ["public/icon-512.png", i512], ["public/maskable-512.png", m512], ["public/manifest.webmanifest", JSON.stringify(manifest, null, 2) + "\n"], ["public/sw.js", SW_JS]],
    head: `<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />\n    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />\n    <link rel="manifest" href="/manifest.webmanifest" />\n    <meta name="mobile-web-app-capable" content="yes" />\n    ${SW_REGISTER}`,
  };
}

const host = (u: string) => u.replace(/^https:\/\//, "").replace(/\/.*$/, "");
/** Reverse-domain Android package name from the live address, for example https://shop.example.com becomes com.example.shop.twa */
export function packageId(url: string, name: string) {
  const parts = host(url).toLowerCase().split(".").filter(Boolean).reverse().map((p) => p.replace(/[^a-z0-9]/g, "")).filter(Boolean).map((p) => (/^[0-9]/.test(p) ? "a" + p : p));
  const base = parts.length >= 2 ? parts.join(".") : "app." + (name.toLowerCase().replace(/[^a-z0-9]/g, "") || "site");
  return base + ".twa";
}

export type KitInput = { url: string; accountName: string };
export async function buildPlayKit(c: AppConfig, input: KitInput): Promise<{ files: ExportFile[]; zipName: string; notes: string[] }> {
  const url = safeUrl(input.url).replace(/\/$/, "");
  if (!/^https:\/\/[^/\s]+\.[^/\s]+/.test(url)) throw new Error("Save your live website address first. It must start with https://");
  const pid = packageId(url, c.businessName); const t = resolveTheme(c);
  const title = c.businessName.slice(0, 30);
  const short = (c.tagline || c.about || c.businessName).replace(/\s+/g, " ").slice(0, 80);
  const full = [c.about, c.tagline && c.about !== c.tagline ? c.tagline : "", c.items.length ? "What you can find in the app:\n" + c.items.slice(0, 8).map((i) => `- ${i.title}`).join("\n") : "", c.hours ? `Hours: ${c.hours}` : "", c.location ? `Find us: ${c.location}` : ""].filter(Boolean).join("\n\n").slice(0, 4000);
  const hasPrivacy = !!(c.legal.privacy || c.legal.privacyPdf);
  const privacyUrl = hasPrivacy ? `${url}/#privacy` : "";
  const twa = {
    packageId: pid, host: host(url), name: c.businessName, launcherName: c.businessName.slice(0, 12), display: "standalone", orientation: "portrait",
    themeColor: c.brandColor, navigationColor: c.brandColor, backgroundColor: t.bg, enableNotifications: false, startUrl: "/",
    iconUrl: `${url}/icon-512.png`, maskableIconUrl: `${url}/maskable-512.png`, appVersion: "1.0.0", appVersionCode: 1, signingMode: "new", fallbackType: "customtabs", webManifestUrl: `${url}/manifest.webmanifest`,
  };
  const assetlinks = [{ relation: ["delegate_permission/common.handle_all_urls"], target: { namespace: "android_app", package_name: pid, sha256_cert_fingerprints: ["PASTE_YOUR_SHA256_FINGERPRINT_HERE"] } }];
  const listing = `STORE LISTING TEXT FOR GOOGLE PLAY
Copy each part into Play Console > Grow > Store presence > Main store listing.

App name (30 characters max)
${title}

Short description (80 characters max)
${short}

Full description (4000 characters max)
${full}

Website address (your live site)
${url}

Privacy policy address
${privacyUrl || "You have not written a privacy policy yet. Google Play requires one. In Oxygen, open Edit > Terms, privacy and refund pages, add it, download your site again, upload it, then use: " + url + "/#privacy"}

Package name (do not change after the first upload)
${pid}
`;
  const readme = `${c.businessName}: Google Play launch kit

WHAT THIS IS
Your website is already installable as a phone app (it has an app icon, opens full screen and works offline). This kit helps you put that same app on Google Play. Oxygen does not build or upload the Android file for you: Google requires it to be signed and uploaded from YOUR Google account.

BEFORE YOU START
1. Your website must be online at ${url} and re-uploaded after downloading from Oxygen with the "Make my site installable as a phone app" option ON (it adds sw.js and manifest.webmanifest).
2. You need a Google Play developer account (one-time $25 fee): play.google.com/console
   IMPORTANT: Google requires accounts created as "personal" after 13 November 2023 to run a closed test with at least 12 testers for 14 continuous days before the app can go public. Accounts registered as an organisation are exempt. Check the current rules in the Play Console help.
3. A phone or tester accounts to try the app before launch.

STEPS
A. Build the Android file (free, about 10 minutes)
   1. Open pwabuilder.com, paste ${url} and press Start.
   2. Choose Package for stores > Android > Google Play.
   3. Use package ID ${pid}. Leave signing on "New key" (download and keep the key file and its password safe: you need them for every update).
   4. Download the ZIP. Inside is an .aab file (upload this) and a file called assetlinks.json (or the SHA-256 fingerprint).
   (Alternative: the file twa-manifest.json in this kit is ready for the Bubblewrap command-line tool: npx @bubblewrap/cli init --manifest=${url}/manifest.webmanifest, then npx @bubblewrap/cli build.)
B. Prove you own the website (needed so the app opens without a browser bar)
   1. Put the assetlinks.json from PWABuilder on your site at ${url}/.well-known/assetlinks.json. In the ready-to-upload folder, create a folder named .well-known and put the file inside, then upload again.
      (kit/assetlinks.template.json shows the shape; replace the fingerprint with yours.)
   2. If you use Play App Signing (recommended), add the "App signing key certificate" SHA-256 from Play Console > Setup > App signing to the same file as well.
C. Create the app in Play Console
   1. Create app > fill name, language, App or Game: App, Free.
   2. Copy the texts from store-listing.txt.
   3. Upload graphics from the graphics folder: icon-512.png (app icon), feature-graphic-1024x500.png. Add at least 2 phone screenshots of your site taken on your phone.
   4. Fill in App content: privacy policy address, ads (No, unless you run ads), content rating questionnaire, target audience, data safety.
   5. Go to Testing > Closed testing, create a release, upload the .aab, add testers and roll out. Follow Google's instructions for production access.

WHAT NOT TO EXPECT
- Google reviews every app. A site that is only a thin wrapper with no real content can be rejected, so make sure your site has real items, pictures and contact details.
- Apple's App Store is not covered by this kit.
`;
  const icon512 = await appIcon(c, 512); const mask = await maskableIcon(c, 512); const feat = await featureGraphic(c);
  const files: ExportFile[] = [
    { path: "README-FIRST.txt", bytes: strToU8(readme) }, { path: "store-listing.txt", bytes: strToU8(listing) },
    { path: "twa-manifest.json", bytes: strToU8(JSON.stringify(twa, null, 2) + "\n") }, { path: "kit/assetlinks.template.json", bytes: strToU8(JSON.stringify(assetlinks, null, 2) + "\n") },
    { path: "graphics/icon-512.png", bytes: icon512 }, { path: "graphics/maskable-512.png", bytes: mask }, { path: "graphics/feature-graphic-1024x500.png", bytes: feat },
  ];
  const notes: string[] = []; if (!hasPrivacy) notes.push("You have no privacy policy yet. Google Play requires one.");
  const n = c.businessName.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "my-app";
  return { files, zipName: `${n}-play-store-kit.zip`, notes };
}
