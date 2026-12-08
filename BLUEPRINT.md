# Project Oxygen: technical blueprint

## Flow
Create (describe) → template draft as an `AppConfig` → edit and preview → save in the browser → Finish page (download source ZIP, GitHub and Netlify guides, checklist, live address).

## Generated application contract
`src/lib/engine/config.ts` defines `AppConfig` (zod). `src/lib/engine/template.ts` builds one from a category and keywords. `src/components/Preview.tsx` renders it. The same renderer files are copied unchanged into every exported project.

## Storage
`src/lib/store.ts` keeps applications and activity in `localStorage`. No server. The source ZIP is the permanent copy.

## Hosting
Static export (`output: "export"`), published from `out` by Netlify. No environment variables.

## Parked for later
`src/features/future-services/`: Supabase accounts, database-backed store, AI drafting and editing, AI pictures, admin. `src/features/network-future/`: community and talent screens. `supabase/`: migrations and tests.
