import { Head } from "@/components/ui";

/** Each Oxygen release has a Lizzy name. Only add an item here once it is built and tested. */
const release = { name: "Lizzy 3", items: [
  { title: "Optional accounts", body: "Sign in with your email to unlock Pro features. Everything that is free today stays free, with no account." },
  { title: "Picture as your home background", body: "Use your own photo as the full background of your home page and choose how dark it is. Free for everyone." },
  { title: "Motion effects (Pro)", body: "Content fades up as people scroll, headlines appear word by word, numbers count up and pictures drift slowly. Choose Off, Subtle or Lively." },
  { title: "Four new looks (Pro)", body: "Glass, Neo-brutal, Aurora glow and Luxe minimal change the whole feel of your website in one tap." },
  { title: "New layouts (Pro)", body: "A Spotlight home top, Bento item boxes, a floating header, a scrolling ticker and a call-to-action banner." },
  { title: "Summit and Orbit website types (Pro)", body: "Summit is a full-screen enterprise site: one big picture under a rounded floating menu, a slideshow and a bold button. Orbit is a full-screen 3D showcase: real 3D products (jar, bottle, box, sneaker) on a coloured scene, with the headline curved behind them. Products turn only when you move the mouse over them or drag with a finger. They never move on their own." },
  { title: "Turn a product photo into 3D (Pro)", body: "Upload a product photo on a plain background and press one button. The background is removed in your browser and the shape is pushed out into a thick 3D object. It works best for flat-faced products such as boxes, packs and tins. It is not a full scan, so round or very detailed products look better with the built-in jar, bottle, box or sneaker." },
  { title: "Drop-down menu header (Pro)", body: "Puts every menu link in one rounded drop-down, on the left or the right, with your logo in the centre. Works on every layout. About, FAQs, Terms, Privacy and Refund pages live in that menu and in the footer." },
  { title: "Free stock photos (free and Pro)", body: "In the picture picker, tap Free photos, search any word, and tap a photo to use it. Photos come from Pexels and a copy is saved in your app." },
  { title: "Phone app and Google Play launch kit (Pro)", body: "On the download page, make your site installable on phones and download a kit with store text, icons and steps to publish on Google Play from your own account." },
  { title: "Click-to-edit preview (free and Pro)", body: "In the preview, tap any text to retype it, tap an empty picture to add one from your device or your library, and use the buttons on top to add pictures, videos, your logo and your colour. Other settings stay in the Edit tab." },
  { title: "Surprise me, progress ring and name ideas (free)", body: "In the editor, the ring shows how finished your site is and what to do next, and Surprise me tries a random new look. On the create page, Need a name? gives ideas." },
  { title: "Share card and confetti (free)", body: "On the download page, make a picture of your site to post on WhatsApp, Instagram or TikTok. Your first download gets a little confetti." },
  { title: "Template of the week (free)", body: "The start page features one category each week. It opens the create page already filled in." },
  { title: "Full website footer (free)", body: "Every site now ends with a footer: your name and headline, shop categories or page links, a Delivery and returns summary with a link to your full Refund page, and your contact details. Only details you filled in are shown." },
  { title: "Your own Terms, Privacy and Refund pages (free)", body: "Upload your own PDF or type the text, for each of the three. Optional starter text for Privacy and Refund is a general template, not legal advice. The business is responsible for what its pages say." },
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
      <div><b>Built by Teenex Multimedia Studio (TMS)</b><p className="mt-1 text-muted">TMS is a multimedia brand focused on 3D animation, graphic design, video and audio editing, UI/UX design and web development. We offer affordable, state-of-the-art work. Oxygen is one of our products.</p>
        <a className="mt-2 inline-block text-accent underline" href="https://www.tiktok.com/@teenexmultimediastudio" target="_blank" rel="noopener noreferrer">Follow TMS on TikTok</a></div></div>
  </>);
}
