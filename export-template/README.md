# __BUSINESS__

This is the complete source code of your website, created with Oxygen. It is a standard React and Vite project that you own. You can open it in VS Code, edit it, host it anywhere that serves static files, and keep it on GitHub.

Oxygen does not host or publish this website. You deploy it yourself, for example on Netlify as described below.

## Run it on your computer

1. Install Node.js (the LTS version) from https://nodejs.org.
2. Open this folder in VS Code and open a terminal (Terminal menu, New Terminal).
3. Run:

       npm install
       npm run dev

4. Open the address the terminal prints (usually http://localhost:5173).

To create the final files that go on the internet, run `npm run build`. The result appears in the `dist` folder.

## Change your content

Everything shown on the website is in `src/content/site.json`: name, headline, about text, colours, items, gallery, questions, contact details and picture locations. Edit it, save, and the page updates while `npm run dev` is running.

- Items with `"sample": true` show a "Sample" badge. Replace their text with your real details and set it to `false`.
- Pictures are in `public/images`. Replace a file with another picture of the same name, or point the `images` entries in `site.json` to a new file.
- The look is controlled by `theme` (editorial, bold, midnight or aurora), `heroLayout` (split, full or centered) and `brandColor`.
- Prices are text you type yourself. Nothing on this site calculates real stock or takes online payment.

## Enquiries, bookings and orders

The forms send their messages to Netlify Forms. After you deploy on Netlify, open your site in the Netlify dashboard, go to Forms, and choose "Enable form detection" if it is not already on, then deploy again. Submissions appear under Forms in the dashboard, and you can add email notifications there. Netlify applies its own usage limits to forms. Order requests do not include online payment: you confirm the total and payment with the customer yourself.

Forms do not work while you run the site on your own computer. They only work once it is deployed on Netlify.

## Put it online with Netlify

Netlify reads `netlify.toml`, so the settings are already correct: build command `npm run build`, publish directory `dist`.

Option A, with GitHub (recommended): upload this folder to a GitHub repository, then in Netlify choose Add new project, Import an existing project, GitHub, pick the repository and deploy. Every later change you save to GitHub redeploys automatically.

Option B, manual: run `npm install` and `npm run build`, then drag the `dist` folder onto https://app.netlify.com/drop while signed in.

No environment variables are needed.

## Files

    index.html               page shell and the hidden Netlify form
    src/main.tsx             starts the site and sends form messages
    src/content/site.json    all your content
    src/components/          the site renderer
    src/lib/engine/          theme and content definitions
    public/                  pictures and icon
    netlify.toml             Netlify settings
    package.json             dependencies and commands

__NOTES__
