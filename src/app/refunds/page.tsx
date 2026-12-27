import type { Metadata } from "next";
import { LegalShell } from "@/components/LegalShell";
export const metadata: Metadata = { title: "Refund policy | Oxygen" };
export default function Refunds() {
  return (<LegalShell title="Refund policy" updated="27 December 2026">
    <p>Oxygen is free to use. This applies only to Pro, which is a paid subscription. It does not cover orders customers place on a website made with Oxygen. Those are handled by the business that owns that website.</p>
    <h2>Cancel any time</h2>
    <p>You can cancel Pro at any time. You keep Pro until the end of the period you already paid for. After that your account returns to free.</p>
    <h2>Refunds</h2>
    <ul><li>If you were charged by mistake, or charged twice, we will refund the extra payment in full.</li><li>If Pro did not work for you, ask within 7 days of your first payment and we will refund it.</li><li>After 7 days, payments for a period already started are not refunded, but you can cancel so the next one does not happen.</li></ul>
    <h2>What you keep</h2>
    <p>Everything you made stays yours, including downloaded sites. Free features keep working after a refund.</p>
    <h2>How refunds are paid</h2>
    <p>Back to the way you paid. Your bank or payment provider may take some days to show it.</p>
  </LegalShell>);
}
