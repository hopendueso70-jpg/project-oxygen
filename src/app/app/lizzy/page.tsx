import { Head } from "@/components/ui";

/** Each Oxygen release has a Lizzy name. Only add an item here once it is built and tested. */
const release = { name: "Lizzy 3", items: [
  { title: "Optional accounts", body: "Sign in with your email to unlock Pro features. Everything that is free today stays free, with no account." },
  { title: "Picture as your home background", body: "Use your own photo as the full background of your home page and choose how dark it is. Free for everyone." },
  { title: "Motion effects (Pro)", body: "Content fades up as people scroll, headlines appear word by word, numbers count up and pictures drift slowly. Choose Off, Subtle or Lively." },
  { title: "Four new looks (Pro)", body: "Glass, Neo-brutal, Aurora glow and Luxe minimal change the whole feel of your website in one tap." },
  { title: "New layouts (Pro)", body: "A Spotlight home top, Bento item boxes, a floating header, a scrolling ticker and a call-to-action banner." },
  { title: "Summit and Orbit website types (Pro)", body: "Summit is a full-screen enterprise site: one big picture with the menu on top, a slideshow and a bold red button. Orbit is a 3D motion showcase where your products float, drift and follow your finger or mouse." },
  { title: "Order system (Pro)", body: "Customers get an order number when they order on your published website and can check its status. You manage every order and add notes on your Orders page." },
  { title: "More room (Pro)", body: "Up to 500 items and 250 gallery pictures, saved safely in your account." },
  { title: "Digital portfolio (Pro)", body: "A new website type for freelancers and creatives: your rate, your skills and your videos from YouTube or Vimeo." },
  { title: "Notepad and cloud save (Pro)", body: "Keep ideas and favourite looks in a notepad, and open your apps and pictures on any device you sign in on." },
  { title: "Store extras (Pro)", body: "Add a delivery partner, let customers choose pay on delivery, show your bank accounts (with a pay-at-your-own-risk note), add a Share this store button, and tag items as Vegan, Halal, Gluten-free and more with a filter for shoppers." },
  { title: "Free and Pro categories", body: "Five categories are free for everyone. More categories open with Pro." },
] };

export default function Lizzy() {
  return (<>
    <Head title="Lizzy" sub="Every Oxygen update has a name. This is the one you are using." />
    <div className="card">
      <p className="text-sm text-muted">Current release</p>
      <h2 className="mt-1 text-2xl font-bold">{release.name}</h2>
      <p className="mt-2 text-sm text-muted">Lizzy is what we call each Oxygen update. The model number goes up with every release.</p>
    </div>
    <h3 className="mb-2 mt-6 font-semibold">What is new in {release.name}</h3>
    <div className="grid gap-3 sm:grid-cols-2">{release.items.map((i) => <div key={i.title} className="card text-sm"><b>{i.title}</b><p className="mt-1 text-muted">{i.body}</p></div>)}</div>
    <div className="card mt-6 flex items-center gap-4 text-sm">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/tms-logo.jpg" alt="Teenex Multimedia Studio logo" width={88} height={88} className="rounded-xl" />
      <div><b>Built by Teenex Multimedia Studio (TMS)</b><p className="mt-1 text-muted">TMS is a company created to solve complex issues. Oxygen is one of its products.</p>
        <a className="mt-2 inline-block text-accent underline" href="https://www.tiktok.com/@teenexmultimediastudio" target="_blank" rel="noopener noreferrer">Follow TMS on TikTok</a></div></div>
  </>);
}
