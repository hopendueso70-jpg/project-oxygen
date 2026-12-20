# Oxygen

Oxygen is a free web tool where business owners describe a business, get an editable web application, and download its complete source code. They keep the code on GitHub and host it themselves on Netlify. Oxygen does not host or publish the generated websites, and it has no accounts: work is saved in the visitor's own browser, and the downloaded source code is the permanent copy.

Built with Next.js 16 (static export), React 19 and Tailwind CSS 4. There is no server, database or API key to set up.

## What is in the platform

| Area | Status |
|---|---|
| Create an application from a category and description | Available (template builder, no AI) |
| Visual editing, preview, your own photos | Available |
| Finish page: source ZIP, GitHub guide, Netlify guide, checklist, live address | Available |
| Saved applications | Kept in the visitor's browser on that device |
| Community | Visible, shows a Coming soon page. Nothing in it is active |
| Talent portfolio | Not released. Code kept in `src/features/network-future/`, not routed |
| AI drafting, AI-assisted editing, AI pictures, accounts, payments | Not in this release. Working code for accounts and AI is parked in `src/features/future-services/` |

## Run locally

Requires Node 20.9 or newer.

    npm install
    npm run dev        # http://localhost:3000

## Put Oxygen online with Netlify

1. Put this folder in a GitHub repository (see the finish-page guide inside the app for beginner steps).
2. In Netlify choose Add new project, Import an existing project, GitHub, and pick the repository.
3. `netlify.toml` already sets the build command `npm run build` and publish directory `out`. No environment variables are needed.
4. Click Deploy. Your address ends in `.netlify.app`; you can attach your own domain in Netlify.

## Source-code export

The finish page builds the ZIP in the browser from `export-template/` plus the renderer files in `src/components` and `src/lib/engine`. `scripts/make-template.mjs` bundles them into `src/lib/export/template.generated.ts` automatically before `dev`, `build` and `typecheck`. The exported project is a Vite + React site with `netlify.toml`, a README, `.env.example` and Netlify Forms for enquiries. It contains no secrets.

## Later

`src/features/future-services/README.md` explains how to restore accounts (Supabase), AI drafting and editing (Claude) and AI pictures (Higgsfield). The `supabase/` folder holds the matching database migrations and tests. Charging for usage would be added together with accounts.
