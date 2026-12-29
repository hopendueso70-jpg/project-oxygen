"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Err, Head, Loading, useLoad } from "@/components/ui";
import { useAccount } from "@/lib/cloud";
import { proFeaturesUsed, withoutPro } from "@/lib/pro";
import { buildDropPackage, buildProject, downloadZip, type ExportResult } from "@/lib/export/build";
import { track } from "@/lib/analytics";
import { confetti } from "@/components/Confetti";
import { makeShareCard } from "@/lib/shareCard";
import { buildPlayKit } from "@/lib/export/pwa";
import { store, type App, type Steps } from "@/lib/store";

const CHECKS: [string, string][] = [
  ["completed", "Application completed"], ["downloaded", "Website downloaded"], ["netlify_account", "Hosting account created"],
  ["deployed", "Website uploaded and live"], ["url_saved", "Website address saved"],
];
const OPTIONAL: [string, string][] = [["github_account", "GitHub account created"], ["repository", "Repository created"], ["uploaded", "Source code uploaded to GitHub"], ["connected", "GitHub connected to a host"]];
const ext = (href: string, label: string, kind = "btn-2") => <a className={`${kind} w-full sm:w-auto`} href={href} target="_blank" rel="noopener noreferrer" onClick={() => track("external_link_clicked", { label })}>{label} ↗</a>;
const Steps_ = ({ items }: { items: React.ReactNode[] }) => <ol className="mt-3 space-y-3">{items.map((t, i) => <li key={i} className="flex gap-3"><span aria-hidden className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-accent/15 text-sm font-semibold text-accent">{i + 1}</span><div className="min-w-0 text-sm leading-relaxed text-muted [&_b]:text-fg [&_code]:rounded [&_code]:bg-line/60 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_code]:text-fg">{t}</div></li>)}</ol>;
const Section = ({ n, title, children }: { n: string; title: string; children: React.ReactNode }) => <section className="card mt-4"><p className="font-mono text-xs uppercase tracking-wider text-accent">{n}</p><h2 className="mt-1 text-xl font-semibold tracking-tight">{title}</h2>{children}</section>;

function Finish({ app }: { app: App }) {
  const [steps, setSteps] = useState<Steps>({ ...app.delivery, completed: true });
  const [url, setUrl] = useState(app.liveUrl ?? "");
  const [pkg, setPkg] = useState<ExportResult | null>(null); const [dropBusy, setDropBusy] = useState(false);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [msg, setMsg] = useState("");
  const [saveErr, setSaveErr] = useState(""); const [pwa, setPwa] = useState(true); const [kitBusy, setKitBusy] = useState(false);
  const acc = useAccount(); const proUsed = proFeaturesUsed(app.config);
  // Free accounts download the free version of the design. Pro accounts download everything they chose.
  const outCfg = acc.plan.pro ? app.config : withoutPro(app.config);
  const wantPwa = acc.plan.pro && pwa;
  const done = CHECKS.filter(([k]) => steps[k]).length;

  async function persist(next: Steps, u = url) { setSteps(next); setSaveErr(""); try { await store.saveDelivery(app.id, next, u.trim()); } catch (e) { setSaveErr((e as Error).message); } }
  const toggle = (k: string) => persist({ ...steps, [k]: !steps[k] });
  useEffect(() => { if (!app.delivery.completed) store.saveDelivery(app.id, { ...app.delivery, completed: true }, app.liveUrl ?? "").catch(() => {}); /* eslint-disable-next-line */ }, []);
  useEffect(() => { track("finish_opened"); }, []);
  useEffect(() => { buildProject(outCfg, fetch, { pwa: wantPwa }).then(setPkg).catch(() => {}); /* eslint-disable-next-line */ }, [app.config, acc.plan.pro, pwa]);

  async function download() {
    setBusy(true); setError(""); setMsg("");
    try { const r = pkg ?? (await buildProject(outCfg, fetch, { pwa: wantPwa })); setPkg(r); downloadZip(r); track("source_downloaded"); if (!steps.downloaded) confetti(); setMsg(`Downloaded ${r.zipName}. Check your Downloads folder. Your site is ready to go live!`); await persist({ ...steps, downloaded: true }); }
    catch (e) { setError("The source code could not be prepared: " + (e as Error).message); }
    setBusy(false);
  }
  async function downloadDrop() {
    setDropBusy(true); setError(""); setMsg("");
    try { const r = await buildDropPackage(outCfg, fetch, { pwa: wantPwa }); downloadZip(r); track("drop_package_downloaded"); if (!steps.downloaded) confetti(); setMsg(`Downloaded ${r.zipName}. Your site is ready to go live! Extract it, then drag the extracted folder onto your host (Step 2).`); await persist({ ...steps, downloaded: true }); }
    catch (e) { setError("The website folder could not be prepared: " + (e as Error).message); }
    setDropBusy(false);
  }
  async function downloadKit() {
    setKitBusy(true); setError(""); setMsg("");
    try { const r = await buildPlayKit(outCfg, { url: url.trim() || app.liveUrl || outCfg.seo.siteUrl, accountName: "" }); downloadZip({ files: r.files, notes: r.notes, zipName: r.zipName }); track("play_kit_downloaded"); setMsg(`Downloaded ${r.zipName}. Open README-FIRST.txt inside it for the steps.`); }
    catch (e) { setError((e as Error).message); }
    setKitBusy(false);
  }
  async function saveUrl() {
    setError(""); setMsg(""); const v = url.trim();
    if (v && !/^https:\/\/\S{4,255}$/.test(v)) { setError("Enter the full website address, starting with https://"); return; }
    const next = { ...steps, url_saved: !!v }; setSteps(next);
    try { await store.saveDelivery(app.id, next, v); if (v) track("live_url_saved"); setMsg(v ? "Website address saved to your dashboard." : "Website address removed."); } catch (e) { setError((e as Error).message); }
  }
  async function shareCard() {
    setError(""); setMsg("");
    try {
      const blob = await makeShareCard(outCfg); const file = new File([blob], `${app.config.businessName.replace(/[^A-Za-z0-9 ._-]/g, "").trim() || "my-site"} share card.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: app.config.businessName }); track("share_card"); return; } catch (e) { if ((e as Error).name === "AbortError") return; } }
      const u = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = u; a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); track("share_card"); setMsg("Share card saved. Post it on WhatsApp, Instagram or TikTok.");
    } catch (e) { setError((e as Error).message); }
  }
  const samples = app.config.items.filter((i) => i.sample).length;
  const tree = pkg?.files ?? [];
  return (<>
    <Head title="Your application is ready" sub={`${app.config.businessName}: download your website, then put it online yourself by dragging it onto a free host. This takes about 10 minutes.`} />
    {proUsed.length > 0 && !acc.plan.pro && <p role="status" className="card mb-3 text-sm text-muted">Your design uses {proUsed.join(", ")}, which are part of Pro. The download will use the free version of your design. Sign in with a Pro account to download all of it.</p>}
    <Err msg={error} />{msg && <p role="status" className="card mb-3 border-cyan/40 text-sm text-cyan">{msg}</p>}

    <section className="card border-accent/50">
      <p className="font-mono text-xs uppercase tracking-wider text-accent">Step 1</p>
      <h2 className="mt-1 text-xl font-semibold tracking-tight">Download your website</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-accent/50 p-4"><b>Ready-to-upload folder</b><span className="ml-2 rounded-full bg-accent/15 px-2 py-0.5 text-xs text-accent">Easiest</span>
          <p className="mt-1 text-sm text-muted">Your finished website, already built. Nothing to install. Extract it and drag the folder onto a host such as Netlify Drop. Best if you do not use GitHub.</p>
          <button className="btn mt-3 w-full" disabled={dropBusy} onClick={downloadDrop}>{dropBusy ? "Preparing…" : "⬇ Download ready-to-upload folder"}</button></div>
        <div className="rounded-xl border border-line p-4"><b>Complete source code</b>
          <p className="mt-1 text-sm text-muted">The full editable project (<code className="font-mono">package.json</code>, README, all pages). Choose this to keep editing the code, or to host through GitHub.</p>
          <button className="btn-2 mt-3 w-full" disabled={busy} onClick={download}>{busy ? "Preparing…" : "⬇ Download complete source code"}</button></div>
      </div>
      {samples > 0 && <p className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm">{samples} item{samples === 1 ? " is" : "s are"} still marked Sample. <Link className="text-accent underline" href={`/app/edit?id=${app.id}`}>Replace them in the editor</Link> before you share the site.</p>}
      <div className="mt-3 rounded-xl border border-line p-4"><b>Share card</b><p className="mt-1 text-sm text-muted">A ready-made picture with your name, headline and look, to post on WhatsApp, Instagram or TikTok.</p><button className="btn-2 mt-3 w-full sm:w-auto" onClick={shareCard}>🖼 Make my share card</button></div>
      <details className="mt-4 text-sm"><summary className="min-h-11 cursor-pointer py-2 text-accent">View source package contents{tree.length ? ` (${tree.length} files)` : ""}</summary>
        <ul className="mt-1 max-h-64 overflow-auto rounded-xl border border-line p-3 font-mono text-xs leading-6 text-muted">{tree.map((f) => <li key={f.path} className="break-all">{f.path}</li>)}{!tree.length && <li>Preparing…</li>}</ul></details>
    </section>

    <section className="card mt-4">
      <p className="font-mono text-xs uppercase tracking-wider text-accent">Pro</p>
      <h2 className="mt-1 text-xl font-semibold tracking-tight">Phone app and Google Play</h2>
      {acc.plan.pro ? <>
        <label className="mt-3 flex min-h-11 cursor-pointer items-start gap-3 text-sm"><input type="checkbox" className="mt-1 size-5 accent-[var(--accent)]" checked={pwa} onChange={(e) => setPwa(e.target.checked)} /><span><b>Make my site installable as a phone app</b><br /><span className="text-muted">Adds an app icon, full-screen opening and offline support to the downloads above. Visitors can add it to their home screen.</span></span></label>
        <div className="mt-3 rounded-xl border border-line p-4"><b>Google Play launch kit</b>
          <p className="mt-1 text-sm text-muted">A ZIP with your store text, icons, a feature graphic, a ready config and step-by-step instructions. Oxygen does not build or upload the Android file: Google needs it signed and uploaded from your own Play Console account. You need your site online first (save its address in Step 3) and the option above switched on.</p>
          <button className="btn-2 mt-3 w-full sm:w-auto" disabled={kitBusy || !(url.trim() || app.liveUrl || outCfg.seo.siteUrl)} onClick={downloadKit}>{kitBusy ? "Preparing…" : "⬇ Download Google Play launch kit"}</button>
          {!(url.trim() || app.liveUrl || outCfg.seo.siteUrl) && <p className="mt-2 text-xs text-muted">Save your live website address in Step 3 to unlock this.</p>}</div>
      </> : <p className="mt-2 text-sm text-muted">Turn your website into an installable phone app and get a Google Play launch kit. This is part of Pro. <Link className="text-accent underline" href="/app/pro">See Pro</Link></p>}
    </section>

    <Section n="Step 2" title="Put it online: drag and drop">
      <p className="mt-2 text-sm text-muted">Hosting means keeping your website on a computer that is always on, so anyone can open it. You upload it yourself to a free host, and the host gives you a public address. Oxygen does not host or publish your website. First <b>extract</b> the downloaded ZIP (Windows: right-click, Extract All. Mac: double-click). You get one folder with <code>index.html</code> inside.</p>
      <div className="mt-4 space-y-3">
        <div className="rounded-xl border border-line p-4"><b>Option A: Netlify Drop</b> <span className="text-xs text-muted">free, simplest, forms work</span>
          <Steps_ items={[<>Open <b>app.netlify.com/drop</b> and sign up or log in (Google, email or GitHub all work).</>, <>Drag the <b>extracted folder</b> from your computer onto the page. On a phone, use a computer for this step, because phones cannot drag folders.</>, <>Wait a few seconds. Netlify shows your live address ending in <code>.netlify.app</code>. If it is temporary, press the button to <b>claim</b> the site with your account so it does not expire.</>, <>Optional: in Site configuration, change the name part of the address. To receive enquiries by email, open Forms and turn on notifications.</>]} />
          <div className="mt-3 flex">{ext("https://app.netlify.com/drop", "Open Netlify Drop", "btn")}</div></div>
        <div className="rounded-xl border border-line p-4"><b>Option B: Cloudflare Pages</b> <span className="text-xs text-muted">free, very fast worldwide</span>
          <Steps_ items={[<>Create a free account at <b>dash.cloudflare.com</b>.</>, <>Open <b>Workers &amp; Pages</b>, choose <b>Create</b>, then <b>Pages</b>, then <b>Upload assets</b> (direct upload).</>, <>Name your project, then drag in the <b>extracted folder</b> (or choose the files) and press <b>Deploy</b>.</>, <>Your address ends in <code>.pages.dev</code>. The website, WhatsApp and email buttons work. The enquiry form button needs Netlify, so on Cloudflare customers should use the WhatsApp and email buttons.</>]} />
          <div className="mt-3 flex">{ext("https://dash.cloudflare.com/sign-up", "Create a Cloudflare account")}</div></div>
        <div className="rounded-xl border border-line p-4"><b>Option C: Any other web host</b> <span className="text-xs text-muted">for example a host you already pay for</span>
          <p className="mt-2 text-sm text-muted">Log in to your host&apos;s file manager (often called cPanel or File Manager) and upload everything inside the extracted folder into the main web folder, usually <code>public_html</code>, so that <code>index.html</code> sits at the top. The site must live at the root of its address (for example <code>yourname.com</code>), not in a sub-folder.</p></div>
      </div>
      <p className="mt-4 rounded-xl border border-line p-3 text-sm text-muted"><b>To update your website later,</b> change it in Oxygen, download the folder again and drag it onto the same host. On Netlify, open your site and use <b>Deploys</b> to drag the new folder in.</p>
    </Section>

    <Section n="Optional" title="Keep a backup on GitHub and update automatically">
      <p className="mt-2 text-sm text-muted">GitHub stores your code safely. If you connect it to Netlify, Cloudflare Pages or Vercel, your website updates by itself every time you upload new files. This uses the <b>complete source code</b> download, and it takes longer to set up, so skip it if drag and drop is enough for you.</p>
      <details className="mt-3 text-sm"><summary className="min-h-11 cursor-pointer py-2 text-accent">Show the GitHub steps</summary>
      <Steps_ items={[
        <><b>Extract</b> the source code ZIP. You get one folder.</>,
        <><b>Create a free account</b> at github.com.</>,
        <>Click the <b>+</b> at the top right and choose <b>New repository</b>. Name it, for example <code>{app.config.businessName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "my-website"}</code>, and create it.</>,
        <>Click <b>uploading an existing file</b>. Open the extracted folder and drag <b>everything inside it</b> (not the folder itself) in. Wait for the upload.</>,
        <>Click <b>Commit changes</b>. Your code is now stored on GitHub.</>,
        <>Connect it to a host: in <b>Netlify</b> choose Add new project, Import an existing project, GitHub. In <b>Cloudflare Pages</b> choose Connect to Git. In <b>Vercel</b> choose Add New, Project, import the repository. Use the build command <code>npm run build</code> and the output folder <code>dist</code> (Vercel and Netlify fill these in). No environment variables are needed.</>,
      ]} />
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">{ext("https://github.com/signup", "Create a GitHub account", "btn")}{ext("https://github.com/new", "Create a new repository")}{ext("https://app.netlify.com/start", "Netlify: import from GitHub")}{ext("https://vercel.com/new", "Vercel: import from GitHub")}</div></details>
    </Section>

    <Section n="Step 3" title="Save your live website address">
      <p className="mt-2 text-sm text-muted">After you have put the site online, paste its address here so you can find it from your dashboard.</p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row"><input className="input min-w-0 flex-1" type="url" inputMode="url" autoComplete="off" placeholder="https://your-site.netlify.app or .pages.dev" aria-label="Live website address" value={url} onChange={(e) => setUrl(e.target.value)} /><button className="btn" onClick={saveUrl}>Save address</button></div>
      {app.liveUrl && <p className="mt-2 text-sm text-muted">Saved: <a className="break-all text-accent underline" href={app.liveUrl} target="_blank" rel="noopener noreferrer">{app.liveUrl}</a></p>}
    </Section>

    <Section n="Progress" title={`Checklist: ${done} of ${CHECKS.length} done`}>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={CHECKS.length}><div className="h-full bg-accent transition-all" style={{ width: `${(done / CHECKS.length) * 100}%` }} /></div>
      <ul className="mt-3">{[...CHECKS, ...OPTIONAL].map(([k, l], n) => <li key={k}><label className="flex min-h-12 cursor-pointer items-center gap-3"><input type="checkbox" className="size-5 accent-[var(--accent)]" checked={!!steps[k]} disabled={k === "completed"} onChange={() => toggle(k)} /><span className={steps[k] ? "text-muted line-through" : ""}>{n >= CHECKS.length ? "Optional: " : ""}{l}</span></label></li>)}</ul>
      <p className="mt-2 text-xs text-muted">Your progress is saved in this browser. Come back to this page any time from My applications.</p>
      <Err msg={saveErr} />
    </Section>

    <div className="mt-6 flex flex-col gap-2 sm:flex-row"><Link className="btn-2" href={`/app/edit?id=${app.id}`}>← Back to editing</Link><Link className="btn-2" href="/app/applications">My applications</Link></div>
  </>);
}
function Load() {
  const id = useSearchParams().get("id"); const { data, error } = useLoad(() => store.apps());
  if (error) return <Err msg={error} />; if (!data) return <Loading />;
  const app = data.find((a) => a.id === id);
  return app ? <Finish key={app.id} app={app} /> : <div className="card">Application not found. <Link className="text-accent underline" href="/app/applications">Back to my applications</Link></div>;
}
export default function FinishPage() { return <Suspense fallback={<Loading />}><Load /></Suspense>; }
