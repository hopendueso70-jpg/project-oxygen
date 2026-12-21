"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui";

const Gear = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: "inline-block", verticalAlign: "middle" }}>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09A1.7 1.7 0 0 0 19.4 15z" />
  </svg>
);
const icon = (i: string, size: number) => (i === "gear" ? <Gear size={size} /> : i);
const nav = [["/app", "Home", "⌂"], ["/app/applications", "Apps", "▦"], ["/app/create", "Create", "＋"], ["/app/network", "Community", "◎"], ["/app/lizzy", "Lizzy", "✦"], ["/app/account", "Settings", "gear"]] as const;

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname().replace(/\/$/, "");
  const on = (h: string) => (h === "/app" ? path === h : path.startsWith(h));
  return (
    <div className="min-h-dvh md:flex">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-1 border-r border-line p-4 md:flex">
        <div className="mb-5 px-2"><Logo /></div>
        {[...nav, ["/app/activity", "Activity", "≡"] as const].map(([h, l, i]) => <Link key={h} href={h} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 ${on(h) ? "bg-accent/15 text-fg" : "text-muted hover:text-fg"}`}><span aria-hidden className="w-5 text-center">{icon(i, 18)}</span>{l}</Link>)}
      </aside>
      <div className="min-w-0 flex-1">
        <div className="sticky top-0 z-10 border-b border-line bg-bg/90 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+.75rem)] backdrop-blur md:hidden"><Logo /></div>
        <main className="mx-auto max-w-5xl px-4 pb-32 pt-6 md:px-8 md:pb-12"><div className="rise">{children}</div></main>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t border-line bg-panel/95 px-[env(safe-area-inset-left)] pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        {nav.map(([h, l, i]) => <Link key={h} href={h} aria-current={on(h) ? "page" : undefined} className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-[11px] ${on(h) ? "text-accent" : "text-muted"}`}><span aria-hidden className="text-xl leading-none">{icon(i, 22)}</span>{l}</Link>)}
      </nav>
    </div>
  );
}
