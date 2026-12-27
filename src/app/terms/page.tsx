import type { Metadata } from "next";
import { LegalShell } from "@/components/LegalShell";
export const metadata: Metadata = { title: "Terms of use | Oxygen" };
export default function Terms() {
  return (<LegalShell title="Terms of use" updated="27 December 2026">
    <p>Oxygen is a web tool made by Teenex Multimedia Studio (TMS). It helps you describe a business, edit a website or app draft, and download the source code or a ready-to-upload folder.</p>
    <h2>What Oxygen does and does not do</h2>
    <ul><li>Oxygen does not host your website. You download it and put it online yourself.</li><li>Your applications are saved in your browser on your device. Clearing your browser data can delete them, so download a backup.</li><li>With a Pro account, your applications can also be saved to your account so you can open them on another device.</li></ul>
    <h2>Orders, delivery and refunds on your website</h2>
    <p>Oxygen is software only. When you add orders, delivery, payments or a refund policy to a website you make, the business that owns the website is the seller. Orders, delivery, returns and refunds to your customers are between you and them. Oxygen is not a party to those sales and does not handle, deliver or refund them. You can add your own Terms, Privacy and Refund policy to your website.</p>
    <h2>Your content</h2>
    <p>You own what you create. You are responsible for the words, prices, pictures and links you put in your site, and for having the right to use them. Do not use Oxygen for anything illegal, deceptive or harmful, or to copy another business’s name, logo or look.</p>
    <h2>Accounts</h2>
    <p>You need an account only for Pro features. Keep your password private. You can ask us to delete your account at any time.</p>
    <h2>Pro</h2>
    <p>Pro adds extra design types, 3D products, store extras, the order system, cloud save and more. Free features stay free. If a Pro subscription ends, you keep what you made, but Pro-only features are removed from new downloads made on a free account.</p>
    <h2>AI help</h2>
    <p>If you connect your own AI key, your requests go from your browser to the provider you choose, under that provider’s terms. Check AI output before you use it.</p>
    <h2>No guarantees</h2>
    <p>Oxygen is provided as it is. Websites it makes are drafts for you to check. We are not responsible for losses from errors in your content, from your hosting, or from payments you set up yourself.</p>
    <h2>Changes</h2><p>We may update these terms. The date at the top shows the latest version.</p>
  </LegalShell>);
}
