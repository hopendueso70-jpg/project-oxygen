import type { Metadata } from "next";
import Link from "next/link";
import { ComingSoon } from "@/components/ComingSoon";
import { Logo } from "@/components/ui";

export const metadata: Metadata = { title: "Community: coming soon" };
export default function PublicCommunity() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-12 pt-[calc(env(safe-area-inset-top)+1rem)]">
      <header className="mb-10 flex items-center justify-between gap-3"><Logo /><Link href="/app/create" className="btn-2">Start building</Link></header>
      <main><ComingSoon inApp={false} /></main>
    </div>
  );
}
