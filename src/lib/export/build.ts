import { zipSync, strToU8 } from "fflate";
import { fontPairs, resolveTheme } from "@/lib/engine/design";
import { analyticsSnippet, safeUrl } from "@/lib/engine/links";
import { autoFaviconSvg, renderIconPng } from "@/lib/logo";
import type { AppConfig } from "@/lib/engine/config";
import { COPIED, OWN } from "./template.generated";
import { pwaFiles } from "./pwa";

export type ExportOptions = { pwa?: boolean };

export type ExportFile = { path: string; bytes: Uint8Array; note?: string };
export type ExportResult = { files: ExportFile[]; notes: string[]; zipName: string; vars?: Record<string, string> };

const FONT_PKG: Record<string, string> = { Fraunces: "fraunces", "Instrument Sans": "instrument-sans", "Space Grotesk": "space-grotesk", Manrope: "manrope", "Playfair Display": "playfair-display", "DM Sans": "dm-sans", Outfit: "outfit", Lora: "lora" };
const slug = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "my-website";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const EXT: Record<string, string> = { png: "png", jpeg: "jpg", webp: "webp" };

function fontsFor(c: AppConfig) {
  const t = resolveTheme(c);
  const names = new Set<string>();
  for (const f of [t.head, t.body, ...(c.brand.logoMode === "text" && c.brand.logoFont ? [fontPairs[c.brand.logoFont]?.head ?? ""] : [])]) { const m = /"([^"]+) Variable"/.exec(f); if (m) names.add(m[1]); }
  return [...names].map((n) => FONT_PKG[n]).filter(Boolean);
}
const b64 = (s: string) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
const fill = (s: string, v: Record<string, string>) => Object.entries(v).reduce((a, [k, x]) => a.split(k).join(x), s);

/** Builds the complete project in memory. Contains no secrets: only the site content the user created. */
export async function buildProject(config: AppConfig, fetcher: typeof fetch = fetch, opts: ExportOptions = {}): Promise<ExportResult> {
  const notes: string[] = [];
  const name = slug(config.businessName);
  const t = resolveTheme(config);
  const fonts = fontsFor(config);
  const out = new Map<string, Uint8Array>();
  const put = (p: string, data: string | Uint8Array) => out.set(p, typeof data === "string" ? strToU8(data) : data);

  // Content: strip generation internals, rewrite pictures to local files.
  const { prompt: _p, generator: _g, ...rest } = config;
  void _p; void _g;
  const images: Record<string, string> = {};
  for (const [slot, src] of Object.entries(config.images)) {
    const safe = slot.replace(/[^a-z0-9-]/gi, "-");
    const m = /^data:image\/(png|jpeg|webp);base64,(.+)$/.exec(src);
    if (m) { const p = `images/${safe}.${EXT[m[1]]}`; put(`public/${p}`, b64(m[2])); images[slot] = `/${p}`; continue; }
    try {
      const r = await fetcher(src);
      if (!r.ok) throw new Error(String(r.status));
      const type = (r.headers.get("content-type") ?? "").split(";")[0];
      const ext = type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
      const p = `images/${safe}.${ext}`; put(`public/${p}`, new Uint8Array(await r.arrayBuffer())); images[slot] = `/${p}`;
    } catch { images[slot] = src; notes.push(`The picture "${slot}" could not be copied into the package, so it still loads from its original web address. Download it and place it in public/images if you want the site to work without that link.`); }
  }
  let design = rest.design;
  const vm = /^data:video\/(mp4|webm);base64,(.+)$/.exec(config.design.heroVideo);
  if (vm && config.design.layout === "summit") { put(`public/media/hero.${vm[1]}`, b64(vm[2])); design = { ...design, heroVideo: `/media/hero.${vm[1]}` }; }
  else if (design.heroVideo.startsWith("data:")) design = { ...design, heroVideo: "" };
  const site = { ...rest, design, schemaVersion: 2, images };
  put("src/content/site.json", JSON.stringify(site, null, 2) + "\n");

  const samples = config.items.filter((i) => i.sample).length;
  if (samples) notes.push(`${samples} item${samples === 1 ? " is" : "s are"} still marked Sample. Replace them in src/content/site.json before sharing the site.`);

  const fav = config.brand.favicon;
  const png = fav === "upload" ? await renderIconPng(config, 512, "favicon") : fav === "logo" ? await renderIconPng(config, 512, "logo") : null;
  let icons = `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />`;
  if (opts.pwa) {
    const p = await pwaFiles(config); for (const [f, d] of p.files) put(f, d); icons = p.head;
  } else if (png) {
    const sizes: [string, number][] = [["favicon-32.png", 32], ["apple-touch-icon.png", 180], ["icon-192.png", 192], ["icon-512.png", 512]];
    for (const [f, n] of sizes) { const b = n === 512 ? png : await renderIconPng(config, n, fav === "upload" ? "favicon" : "logo"); if (b) put(`public/${f}`, b); }
    icons = `<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />\n    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />\n    <link rel="manifest" href="/manifest.webmanifest" />`;
    put("public/manifest.webmanifest", JSON.stringify({ name: config.businessName, short_name: config.businessName.slice(0, 12), start_url: "/", display: "standalone", theme_color: config.brandColor, background_color: t.bg, icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }] }, null, 2) + "\n");
  } else {
    put("public/favicon.svg", autoFaviconSvg(config));
    if (fav !== "auto") notes.push(fav === "logo" ? "You chose your logo as the tab icon but no logo picture or text is set, so a letter icon is used." : "You chose an uploaded tab icon but none was uploaded, so a letter icon is used.");
  }
  const q = config.seo; const siteUrl = safeUrl(q.siteUrl).replace(/\/$/, "");
  const share = config.images.share ? (images.share ?? "") : "";
  const title = esc(q.title.trim() || config.businessName); const desc = esc(q.description.trim() || config.tagline || config.about.slice(0, 150));
  const og = [`<meta property="og:type" content="website" />`, `<meta property="og:title" content="${title}" />`, `<meta property="og:description" content="${desc}" />`, siteUrl && `<meta property="og:url" content="${esc(siteUrl)}/" />`,
    siteUrl && share.startsWith("/") ? `<meta property="og:image" content="${esc(siteUrl + share)}" />\n    <meta name="twitter:card" content="summary_large_image" />` : `<meta name="twitter:card" content="summary" />`].filter(Boolean).join("\n    ");
  if (config.images.share && !siteUrl) notes.push("You added a share picture but not your website address, so link previews will not show it. Add the address under Search, sharing and statistics and download again.");
  if (config.analytics.kind !== "none" && !analyticsSnippet(config.analytics)) notes.push("The visitor statistics ID looks invalid, so no statistics code was added.");
  const vars = {
    __PROJECT_NAME__: name, __TITLE__: title, __DESCRIPTION__: desc, __ICONS__: icons, __OG__: og, __ANALYTICS__: analyticsSnippet(config.analytics),
    __THEME_COLOR__: config.brandColor, __BG__: t.bg, __BUSINESS__: config.businessName,
    __FONT_IMPORTS__: fonts.map((f) => `import "@fontsource-variable/${f}";`).join("\n"),
    __NOTES__: notes.length ? "## Before you share the siteUrl\n\n" + notes.map((n) => `- ${n}`).join("\n") + "\n" : "",
  };
  for (const [p, body] of Object.entries(OWN)) {
    if (p === "package.json") {
      const pkg = JSON.parse(fill(body, vars));
      const keep: Record<string, string> = {};
      for (const [k, v] of Object.entries<string>(pkg.dependencies)) if (!k.startsWith("@fontsource-variable/") || fonts.includes(k.split("/")[1])) keep[k] = v;
      pkg.dependencies = keep; put(p, JSON.stringify(pkg, null, 2) + "\n"); continue;
    }
    put(p, fill(body, vars));
  }
  for (const [p, body] of Object.entries(COPIED)) put(p, body);
  const files = [...out.entries()].map(([path, bytes]) => ({ path, bytes })).sort((a, b) => a.path.localeCompare(b.path));
  return { files, notes, zipName: `${name}-source.zip`, vars };
}

const DROP_README = (name: string, notes: string[]) => `${name}: your finished website, ready to upload

This folder is the COMPLETE website. There is nothing to install or build.
Open index.html in this folder only after uploading: it needs a web host to show.

HOW TO PUT IT ONLINE (pick one, all are free):

1. Netlify Drop  -> go to app.netlify.com/drop and drag THIS folder onto the page.
2. Cloudflare Pages -> dash.cloudflare.com > Workers & Pages > Create > Pages > Upload assets, then drag this folder in.
3. Any other web host -> upload the files in this folder so that index.html sits at the top level.

Enquiry forms work on Netlify (Forms). On other hosts the pictures, pages and WhatsApp and email buttons work, but the form button needs a form service.

To change anything later, edit it in Oxygen, download this folder again and upload it again.
${notes.length ? "\nBefore you share the site:\n" + notes.map((n) => "- " + n).join("\n") + "\n" : ""}`;

/** The finished website as a folder: nothing to install or build. Drag it onto Netlify Drop, Cloudflare Pages and similar hosts. */
export async function buildDropPackage(config: AppConfig, fetcher: typeof fetch = fetch, opts: ExportOptions = {}): Promise<ExportResult> {
  const proj = await buildProject(config, fetcher, opts); const v = proj.vars ?? {};
  const mr = await fetcher("/drop-template/manifest.json"); if (!mr.ok) throw new Error("The website template could not be loaded. Check your internet connection and try again.");
  const list: string[] = await mr.json(); const out: ExportFile[] = [];
  for (const f of list) {
    const r = await fetcher(`/drop-template/${f}`); if (!r.ok) throw new Error(`Could not load ${f}.`);
    let bytes = new Uint8Array(await r.arrayBuffer());
    if (f === "index.html") {
      let h = new TextDecoder().decode(bytes);
      h = h.replace("__TITLE__", () => v.__TITLE__).replace("__DESCRIPTION__", () => v.__DESCRIPTION__).replace('content="#ffffff"', () => `content="${v.__THEME_COLOR__}"`)
        .replace("<!--__OG__-->", () => v.__OG__).replace("<!--__ICONS__-->", () => v.__ICONS__).replace("<!--__ANALYTICS__-->", () => v.__ANALYTICS__);
      bytes = strToU8(h);
    }
    out.push({ path: f, bytes });
  }
  for (const f of proj.files) {
    if (f.path.startsWith("public/")) out.push({ path: f.path.slice(7), bytes: f.bytes });
    else if (f.path === "src/content/site.json") out.push({ path: "site.json", bytes: f.bytes });
  }
  const name = slug(config.businessName); out.push({ path: "README-FIRST.txt", bytes: strToU8(DROP_README(config.businessName, proj.notes)) });
  out.sort((a, b) => a.path.localeCompare(b.path));
  return { files: out, notes: proj.notes, zipName: `${name}-ready-to-upload.zip` };
}

export function zipProject(r: ExportResult): Uint8Array {
  const root = r.zipName.replace(/\.zip$/, "");
  const tree: Record<string, Uint8Array> = {};
  for (const f of r.files) tree[`${root}/${f.path}`] = f.bytes;
  return zipSync(tree, { level: 6 });
}

export function downloadZip(r: ExportResult) {
  const blob = new Blob([zipProject(r) as BlobPart], { type: "application/zip" });
  const url = URL.createObjectURL(blob); const a = document.createElement("a");
  a.href = url; a.download = r.zipName; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
