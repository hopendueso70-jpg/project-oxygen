# Parked services (not part of the current release)

This folder holds working code for features that were switched off to keep launch simple. Nothing here is routed, built or typechecked (`tsconfig.json` excludes it).

- `app/login`, `signup`, `forgot`, `reset`, `lib/supabase.ts`, `lib/authErrors.ts`, `AuthForm.tsx`: email and password accounts with Supabase.
- `lib/liveStore.ts`: saves applications to the Supabase database instead of the browser.
- `app/admin`: platform admin page.
- `app/api/generate`, `edit`, `images`, `status`, `lib/server`, `AiEdit.tsx`, `lib/api.ts`: AI drafting, AI-assisted editing (Claude) and AI pictures (Higgsfield).
- `/supabase` at the project root: database migrations and tests for the account system.

To bring a feature back, move its files into `src/app` or `src/lib`, point the imports at their new location, restore the Supabase environment variables from the old `.env.example` notes in the project README history, and re-add the pieces of `store.ts` that call it.
