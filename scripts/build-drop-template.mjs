// Builds the generic, ready-to-upload website used by "Drop-ready folder" downloads.
// It is the same site as the source-code export, but reads its content from /site.json at runtime,
// so Oxygen only has to add site.json, pictures and icons. Run manually after changing the renderer:
//   node scripts/build-drop-template.mjs
// Output goes to public/drop-template/ (committed) with a manifest.json listing every file.
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { execSync } from "node:child_process";
const root = process.cwd(); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "oxygen-drop-"));
const cp = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); };
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk(path.join(root, "export-template"))) cp(f, path.join(tmp, path.relative(path.join(root, "export-template"), f)));
// keep in sync with scripts/make-template.mjs
for (const f of ["src/components/Preview.tsx", "src/components/Art.tsx", "src/components/siteCss.ts", "src/components/Logo.tsx", "src/components/Pay.tsx", "src/lib/engine/config.ts", "src/lib/engine/catalog.ts", "src/lib/engine/design.ts", "src/lib/engine/links.ts", "src/lib/engine/orderApi.ts", "src/components/Stage3D.tsx", "src/lib/engine/three/items.ts", "src/lib/engine/three/models.ts", "src/lib/engine/three/stage.ts"]) {
  fs.mkdirSync(path.dirname(path.join(tmp, f)), { recursive: true });
  fs.writeFileSync(path.join(tmp, f), fs.readFileSync(path.join(root, f), "utf8").replace(/^"use client";\r?\n/, ""));
}
const pkgPath = path.join(tmp, "package.json"); fs.writeFileSync(pkgPath, fs.readFileSync(pkgPath, "utf8").replace("__PROJECT_NAME__", "oxygen-drop"));
const fonts = JSON.parse(fs.readFileSync(pkgPath, "utf8")); const imports = Object.keys(fonts.dependencies).filter((k) => k.startsWith("@fontsource-variable/")).map((k) => `import "${k}";`).join("\n");
fs.writeFileSync(path.join(tmp, "src/main.tsx"), `${imports}
import { createRoot } from "react-dom/client";
import { Preview, type Submit } from "@/components/Preview";
import { appConfigSchema } from "@/lib/engine/config";
import { resolveTheme } from "@/lib/engine/design";
import "./index.css";

const send: Submit = async (kind, p) => {
  const res = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ "form-name": "oxygen-site", kind, name: p.name, contact: p.contact, message: p.message }).toString() });
  if (!res.ok) throw new Error("Your message could not be sent. Please try again, or contact us directly.");
};
const root = document.getElementById("root")!;
fetch("/site.json").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then((raw) => {
  const config = appConfigSchema.parse({ generator: "template", prompt: "", ...raw });
  document.body.style.background = resolveTheme(config).bg;
  createRoot(root).render(<Preview config={config} mode="public" credit={false} onSubmit={send} />);
}).catch(() => { root.textContent = "This website could not load its content (site.json is missing)."; });
`);
const ix = path.join(tmp, "index.html");
fs.writeFileSync(ix, fs.readFileSync(ix, "utf8").replace(/^\s*(__OG__|__ICONS__|__ANALYTICS__)\s*$/gm, "    <!--$1-->").replace('content="__THEME_COLOR__"', 'content="#ffffff"'));
const css = path.join(tmp, "src/index.css"); fs.writeFileSync(css, fs.readFileSync(css, "utf8").replace("__BG__", "#ffffff"));
execSync("npm install --no-audit --no-fund --silent", { cwd: tmp, stdio: "inherit" });
execSync("npx vite build", { cwd: tmp, stdio: "inherit" });
const out = path.join(root, "public/drop-template"); fs.rmSync(out, { recursive: true, force: true });
const dist = path.join(tmp, "dist"); const list = walk(dist).map((f) => path.relative(dist, f).split(path.sep).join("/"));
for (const f of list) cp(path.join(dist, f), path.join(out, f));
fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(list.filter((f) => f !== "favicon.svg" || true)));
console.log(`drop template: ${list.length} files`);
