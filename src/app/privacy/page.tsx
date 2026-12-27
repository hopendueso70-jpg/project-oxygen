import type { Metadata } from "next";
import { LegalShell } from "@/components/LegalShell";
export const metadata: Metadata = { title: "Privacy policy | Oxygen" };
export default function Privacy() {
  return (<LegalShell title="Privacy policy" updated="27 December 2026">
    <p>This explains what Oxygen keeps about you. Oxygen is made by Teenex Multimedia Studio (TMS).</p>
    <h2>If you do not sign in</h2>
    <p>Your applications, pictures and settings stay in your own browser. They are not sent to us.</p>
    <h2>If you create an account</h2>
    <ul><li>We keep your email address and sign-in details so you can log in.</li><li>With Pro cloud save we also keep the applications, pictures, notes and favourite looks you choose to save.</li><li>If you use the order system, we keep the orders customers place on your website (name, phone or email, message, items) so you can see them. They belong to you.</li></ul>
    <h2>Visitor counting</h2>
    <p>Oxygen counts visits and which features are used with Umami, a privacy-friendly tool that sets no cookies. It records page visits and feature names only, never what you type or the content of your applications.</p>
    <h2>Your AI key</h2>
    <p>If you connect your own AI key, it is stored in your browser only. It is sent directly to the AI provider you picked, never to us.</p>
    <h2>Websites you download</h2>
    <p>Once you download and publish a site, you run it. If you add analytics, payments or forms, those services have their own privacy rules, and you are responsible for telling your visitors.</p>
    <h2>Who can see your data</h2>
    <p>Only you, through your account. Our database is set so each person can read only their own rows. We do not sell your data.</p>
    <h2>Your choices</h2>
    <p>You can delete applications, notes and orders in the app. You can ask us to delete your account and everything saved with it.</p>
  </LegalShell>);
}
