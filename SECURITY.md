# Oxygen security notes

- **No secrets in this repository.** Only the Supabase project address and its *publishable* key appear in the code. Both are designed to be public; the database rules decide what they allow. Never add a secret key (service role, Paystack `sk_`, Resend, AI provider keys) to this repo or to `NEXT_PUBLIC_*` settings.
- **"Admin" pages are not the lock.** `/app/*` is a static website, so anyone can open those pages. What protects data is row level security in the database: accounts, apps, notes and orders can only be read or changed by their owner, and writes need an active Pro plan.
- **Public order functions.** `place_order` and `track_order` are the only things an anonymous visitor can call. They check input sizes, refuse owners without Pro, limit spam, and `track_order` needs the order number *and* the phone or email used.
- **Least privilege.** Signed-in users cannot truncate tables or change their own plan. Internal helper functions are not callable through the API.
- **Browser protection.** `netlify.toml` sets a Content-Security-Policy (only listed outside addresses are allowed), HSTS, no framing, no sniffing and a restrictive Permissions-Policy.
- **Uploads.** Pictures and videos go to storage folders named after the account; the database refuses uploads outside your own folder, from free accounts, or past 3 videos per app.
- **Still to do before launch:** turn on leaked-password protection and a minimum password length in Supabase Auth settings, set up two-step sign-in on your Supabase, GitHub, Netlify and Paystack accounts, and keep secrets only in Supabase/Netlify secret settings.
