import Link from "next/link";
import { Logo } from "@/components/ui";
import { WeekPick } from "@/components/WeekPick";

const features = [
  ["Instant starting draft", "Describe your business, pick a category and get an editable website or application in seconds."],
  ["Visual editing", "Change content, colours, layout and pictures, and preview on phone, tablet and desktop before you save."],
  ["Your complete source code", "Download the whole project as a ZIP, keep it on GitHub and host it on Netlify. You own everything."],
  ["Private and free", "No account and no payment. Your work stays in your own browser until you choose to share it."],
];
const steps = [["Describe", "Tell us about your business."], ["Edit", "Adjust the draft until it fits."], ["Download", "Get the complete source code."], ["Launch", "Put it online with GitHub and Netlify."]];
export default function Landing() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-[calc(env(safe-area-inset-bottom)+3rem)] pt-[calc(env(safe-area-inset-top)+1rem)]">
      <header className="flex items-center justify-between gap-3"><Logo /><nav className="flex items-center gap-2"><Link href="/community" className="flex min-h-11 items-center px-3 text-sm text-muted">Community</Link><Link href="/app" className="btn-2">My applications</Link></nav></header>
      <main>
        <section className="rise relative overflow-x-clip py-16 sm:py-28"><div className="glow" aria-hidden />
          <p className="font-mono text-xs uppercase tracking-[.2em] text-cyan">Free to use</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">Your business, <span className="bg-gradient-to-r from-accent to-cyan bg-clip-text text-transparent">running as its own app.</span></h1>
          <p className="mt-5 max-w-xl text-lg text-muted">Oxygen helps owners and organisations create web applications without writing code, then hands you the complete source code to host anywhere.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row"><Link href="/app/create" className="btn">Start building</Link><Link href="/app" className="btn-2">My applications</Link></div>
        </section>
        <WeekPick />
        <section className="mt-12"><h2 className="mb-4 text-xl font-semibold">What you can do</h2>
          <div className="grid gap-3 sm:grid-cols-2">{features.map(([t, d]) => <article key={t} className="card"><h3 className="font-semibold">{t}</h3><p className="mt-2 text-sm text-muted">{d}</p></article>)}</div></section>
        <section className="mt-12"><h2 className="mb-4 text-xl font-semibold">How it works</h2>
          <ol className="grid gap-3 sm:grid-cols-4">{steps.map(([t, d], i) => <li key={t} className="card"><span className="font-mono text-xs text-cyan">0{i + 1}</span><b className="mt-1 block">{t}</b><span className="text-sm text-muted">{d}</span></li>)}</ol></section>
      </main>
      <footer className="mt-14 border-t border-line pt-6 text-sm text-muted">Oxygen is free. You deploy your own website; Oxygen does not host it for you.<span className="mt-2 flex flex-wrap gap-4"><Link href="/terms" className="underline">Terms of use</Link><Link href="/privacy" className="underline">Privacy policy</Link><Link href="/refunds" className="underline">Refund policy</Link></span></footer>
    </div>
  );
}
