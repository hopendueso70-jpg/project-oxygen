import Link from "next/link";
import { Logo } from "@/components/ui";

export const legalLinks = [["/terms", "Terms of use"], ["/privacy", "Privacy policy"], ["/refunds", "Refund policy"]] as const;
export function LegalShell({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-14 pt-[calc(env(safe-area-inset-top)+1rem)]">
      <header className="mb-8 flex items-center justify-between gap-3"><Logo /><Link href="/app/create" className="btn-2">Start building</Link></header>
      <main className="space-y-4 leading-relaxed [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-semibold [&_ul]:list-disc [&_ul]:pl-6">
        <h1 className="text-3xl font-semibold">{title}</h1><p className="text-sm text-muted">Last updated {updated}</p>
        <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm">This is a plain-language draft. It has not yet been reviewed by a lawyer, and it can change before Pro opens.</p>
        {children}
      </main>
      <footer className="mt-12 flex flex-wrap gap-4 border-t border-line pt-5 text-sm text-muted">{legalLinks.map(([h, l]) => <Link key={h} href={h} className="underline">{l}</Link>)}</footer>
    </div>
  );
}
