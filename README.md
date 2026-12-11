# RealEstate-Fullstack — Project & Session Handoff

> **Purpose of this file:** resume notes. If context was cleared, read this first — it records what the app is, what was changed in the working sessions, and what is still pending. Update the "Session log" and "Pending" sections as work continues.

## Project at a glance

Expo / React Native real-estate app (built for the owner's CV), **targeted at South African users** (Rand pricing, SA cities). The app was originally seeded with Indian data/pricing and was localised to SA in these sessions.

- **Stack:** Expo SDK 58 · React Native 0.88 · React 19 · NativeWind (Tailwind) · Expo Router (file-based, routes in `app/`)
- **Auth:** Clerk (`@clerk/expo`) — `ClerkProvider` in `app/_layout.tsx`, `useAuth`/`useUser`/`useSignIn`/`useSignUp`
- **Backend:** Supabase (`@supabase/supabase-js`)
  - `lib/supabase.ts` — anon client `supabase` (public reads)
  - `createClerkSupabaseClient(getToken)` — RLS-authenticated client (writes/saved)
  - Storage bucket: `property-images`
- **State:** Zustand — `store/userStore.ts` (`isAdmin`, `setIsAdmin`), `store/filterStore.ts` (`search`, `type`, `bedrooms`, `minPrice`, `maxPrice`)
- **Pricing rule:** all prices display via `lib/utils.ts` → `formatPrice()` → `R…` / `R…M`, locale `en-ZA`. Never hardcode ₹ or `en-IN` again.
- **Types:** `types/index.ts` → `Property` (`id, title, description, price, type, bedrooms, bathrooms, area_sqft, address, city, latitude, longitude, images[], is_featured, is_sold, created_at`)

### Supabase schema (inferred from code)

- `properties` — as `Property` above; `type` ∈ apartment/house/villa/studio
- `saved_properties` — `id, property_id, user_clerk_id`
- `users` — `clerk_id, email, first_name, last_name, avatar_url, is_admin` (synced by `hooks/useUserSync`)

### Code map

- `app/(auth)/` — sign-in, sign-up (`_layout.tsx` redirects signed-in users to /(root)/(tabs))
- `app/(root)/` — gated stack (`_layout.tsx` redirects signed-out users to sign-in)
  - `(tabs)/index.tsx` Home (featured carousel + recommended list)
  - `(tabs)/search.tsx` Search + filters (`components/FilterModal.tsx`)
  - `(tabs)/create.tsx` Add Property (admin only tab) — image upload, location detect, validation
  - `(tabs)/saved.tsx`, `(tabs)/profile.tsx`
  - `property/[id].tsx` Property detail (image carousel, OSM map embed, WhatsApp enquire)
- `components/` — `PropertyCard`, `FeaturedCard`, `FilterModal`, `Skeleton`
- `hooks/` — `useSupabase`, `useSavedProperty`, `useUserSync`
- Tabs use **NativeTabs** (`expo-router/native-tabs`, iOS native tabs — selection animation is OS-handled, nothing to tune)
- Root layout uses `<Slot/>` inside `ClerkProvider`; both stacks use `headerShown: false`

### Env vars (`.env`, keys are publishable/anon only)

`EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`, `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_KEY`

⚠️ `.env` is currently **tracked in git** (`.gitignore` only covers `.env*.local`). Low risk (publishable keys) but consider untracking/history-cleaning before making the repo public.

### Project rules (`AGENTS.md` — must follow)

- Expo ships breaking changes: read `expo` version in `package.json`, fetch versioned docs (`docs.expo.dev/versions/v<major>.0.0/`, `llms.txt`) before touching Expo/RN APIs — don't answer from memory.
- Install packages only via `npx expo install <pkg>` (resolves SDK-compatible versions).
- Run `npx tsc --noEmit` and `npx expo lint` before declaring work done.
- CNG: `ios/`/`android/` are generated — never hand-edit; configure in `app.json`/plugins.
- ⚠️ **Gotcha:** `npx expo lint` auto-installs ESLint + `eslint.config.js` and heavily churns `package.json`/`package-lock.json`. If that churn wasn't intended, revert it (`git checkout -- package.json package-lock.json`, delete `eslint.config.js`). Done twice already.

## Run it

```powershell
npx expo start --tunnel   # tunnel URL changes every restart — scan the fresh QR in Expo Go
npx tsc --noEmit          # typecheck (currently clean)
```

- "Could not connect to development server" on device ⇒ Metro simply isn't running (previous terminal closed/Ctrl+C). Bundle succeeding ≠ server alive. Restart `expo start`, re-scan QR; reloading the stale session won't work.
- A tunnel dev server was left running in a terminal tab ("Expo dev server") during these sessions — may or may not still be alive; check before assuming.

## Session log (what happened, in order)

1. **Repo study** — summarised the app (see map above).
2. **Graphify** — full knowledge graph built from scratch: `graphify-out/` (graph.html/json, GRAPH_REPORT.md, manifest, cost). Edges imperfect (duplicate `contains`/`calls` pairs, a few dangling endpoints) but usable. `graphify query/explain/path` MCP tools exist (stdio server may timeout; HTTP server needs auth via `/mcp`).
3. **SA SQL seed conversion** — Indian seed script rewritten to SA properties (Cape Town, Johannesburg, Durban, Pretoria, Stellenbosch) priced in Rands matching `formatPrice`.
4. **SA code scan + fixes** (committed as `1f533b4` "Tailored pricing and SQL editor to best fit the SA user/audience"):
   - `create.tsx`: ₹→R and `en-IN`→`en-ZA` in validation + price labels; placeholders `Mumbai`→`Cape Town`, `Modern 3BHK in Bandra`→`Modern 3-bed in Sea Point`
   - `FilterModal.tsx:164`: `Price Range (₹)`→`(R)` (presets `Under R1M…Above R5M` and `R` input prefixes were already correct)
   - `property/[id].tsx:30`: WhatsApp `ADMIN_PHONE = "27824011283"` (from local `0824011283`; wa.me needs `27` + no leading 0)
   - `profile.tsx`: support email → `liyathandwamani68@gmail.com`
5. **Metro tunnel outage** — diagnosed dead dev server, restarted with `npx expo start --tunnel`.
6. **Smooth transitions + skeleton loaders** (🚧 **uncommitted** — see Pending):
   - Both stacks (`app/(root)/_layout.tsx`, `app/(auth)/_layout.tsx`): `animation: "fade_from_bottom"`, `animationDuration: 350` (default was 500ms slide), plus `fullScreenGestureEnabled: true` on main stack. Options verified against installed types in `node_modules/expo-router/build/react-navigation/native-stack/types.d.ts`.
   - New `components/Skeleton.tsx`: shared `Pulse` (RN `Animated`, native driver, no new deps) + `PropertyCardSkeleton`, `FeaturedCardSkeleton`, `PropertyDetailSkeleton`, `ProfileSkeleton` mirroring real card layouts.
   - Replaced full-screen/content spinners in Home (featured + recommended), Saved, Search, Profile, Property Detail. **Button spinners intentionally kept** (sign-in/up, create submit/upload, save-heart, profile camera) — skeletons inside buttons read as broken.
   - `tsc --noEmit` passes. Lint not re-run for this change (pre-existing errors, see Pending).

## Pending / next steps

1. **Device feel-check (do first):** reload app in Expo Go (restart tunnel server if dead, scan new QR). If fade feels slow, drop `animationDuration` 350→250.
2. **Commit the skeleton/transition work** — currently uncommitted: modified `app/(auth)/_layout.tsx`, `app/(root)/_layout.tsx`, `(tabs)/index|saved|search|profile.tsx`, `property/[id].tsx`; new `components/Skeleton.tsx`. (Prior SA work is already committed: `1f533b4`.)
3. **Optional bigger polish (offered, not yet requested):** Reanimated shared-element image transitions (card image morphs into detail carousel). More edge cases; only if user asks.
4. **Optional:** area still shown as `ft²` backed by `area_sqft` DB column. SA norm is m², but needs display conversion + seed-data decision — deliberately left alone.
5. **Pre-existing lint errors** (from `npx expo lint`, unrelated to recent changes): components created during render (`Counter`/`Toggle` in `create.tsx`), `fetchProperty` used before declaration in `property/[id].tsx`, ~18 warnings (unused imports incl. `formatPrice` in FilterModal, duplicate react import in sign-up). Fix opportunistically.
6. **Housekeeping:** `.env` tracked in git (see warning above); `graphify-out/cache/hook_sessions/*.nudges` keeps getting committed by hooks — noise commits like `89ec935`, consider ignoring `graphify-out/cache/`.

## Working style notes

- User often runs slash commands/skills (`/graphify`, `/ponytail lite` currently active — smallest complete change, name the smaller option). Keep diffs minimal; verify with `tsc` after edits; report outcomes faithfully (including what wasn't checked).
- Don't commit/push unless asked. Reference files as `[name](path:line)` links.
