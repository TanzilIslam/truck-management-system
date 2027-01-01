# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## What this is

Truck management for Samanta Transport, a freight business on the island of Bhola, Bangladesh. There is one admin user, who mostly works from an Android phone. The core loop: find a truck that fits an order, call its driver, log where the truck is, then create a chalan (a delivery order). A mokam is a trading place that clients are linked to.

Next.js 16 (App Router), React 19, TypeScript, Tailwind 4, shadcn/ui, Drizzle on Neon Postgres, Better Auth, Vercel Blob.

## Commands

Use pnpm. There is no test suite; check changes with `typecheck`, `lint` and the running app.

- `pnpm dev`, `pnpm build`
- `pnpm typecheck` runs `next typegen` first, which generates the global `PageProps<"/route">` and `RouteContext<"/route">` types
- `pnpm lint`, or `pnpm lint <file>` for one file
- `pnpm db:generate` after editing `src/db/schema.ts`; check the SQL in `drizzle/`, then `pnpm db:migrate`
- `pnpm admin:set` creates the admin or resets its login from `.env.local`, and logs out every session

Setup values are described in `.env.example`. Migrations and `admin:set` run against whatever database `.env.local` points to, and deploying does not run migrations. `pnpm migrate:old` (`scripts/migrate/`) is the one-time import from the old Supabase system; without `--save` it saves nothing.

## Architecture

**Layers.** Pages in `src/app/(app)/` are server components that read from `src/server/<entity>.ts` (`server-only` queries). Client components call `src/server/<entity>-actions.ts` (`"use server"` mutations). `src/lib/` holds code shared by both sides, including the zod schemas that parse form data and URL filters. `src/db/schema.ts` imports `src/lib/options.ts` by relative path because it is also loaded outside Next.js, by drizzle-kit and the scripts.

**Auth.** `src/proxy.ts` (the Next.js 16 name for middleware) only checks that a session cookie exists. The real check is `requireAdmin()`, which must be the first line of every protected page or layout, query and server action. Sign-up is disabled.

**Forms.** Actions take `FormData`, validate it with zod and return field errors rather than throwing; anything unexpected throws and the form shows a toast. Checkboxes and multi-value fields need `formData.has` / `getAll` in the action, because `Object.fromEntries` leaves out unchecked boxes and keeps only the last of several values. Small entities (clients, mokams, products) are edited in a `FormDialog`, and their actions call `refresh()` from `next/cache`. Trucks and chalans have full-page forms that navigate after saving. Delete actions for records with their own page don't refresh, since that page may be the one being viewed.

**List filters live in the URL.** They are parsed with a schema whose fields `.catch()` bad values, so a broken URL never errors. The last truck search, the saved searches and a call not yet logged are kept in cookies (`COOKIES` in `src/lib/truck-search.ts`); opening `/trucks` with no query redirects to the last search. The `chalan` and `client` params put the truck list in "choosing a truck for…" mode.

**Call status** decides which trucks are worth calling, and drives the tabs of the truck list and its "Best to call" order. It is derived from the newest `truck_calls` row and never stored. The rules exist twice and must be changed together: `getCallStatus()` in `src/lib/call-status.ts`, and the SQL `case` in `getTrucks()` in `src/server/trucks.ts`.

**Calling a driver** goes through `CallLogProvider` (`src/components/trucks/call-log.tsx`), mounted in the app layout. Use its buttons (`TruckPhone`, `TruckCallButton`, `CallButtons`) for truck phone numbers rather than a plain `tel:` link: they warn when a call would only disturb the driver, and open the log popup.

**Photos** are shrunk in the browser to WebP of at most 1 MB (JPEG in Safari), limited to 4 truck photos and 4 documents per truck (`src/lib/options.ts`), uploaded one at a time through a server action to a private Blob store, and served by `/api/files/[...path]` after a session check. Trucks store Blob pathnames, not URLs. Render them with `unoptimized`, because the image optimizer has no session.

**Data details**
- `clients.mokamIds` and `mokams.productIds` are Postgres arrays without foreign keys, so deleting a mokam or product must also remove its id from them.
- Dates are always Bangladesh time. Use `src/lib/dates.ts`, and `at time zone 'Asia/Dhaka'` in SQL. Date-only columns are `"YYYY-MM-DD"` strings.
- Money is whole taka, stored as integers.
- Old imported rows can have gaps that new ones can't, such as chalans with no status.
- A phone field can hold several numbers and Bangla digits; use `src/lib/phone.ts`.

## UI conventions

- Design for the phone first: pages are meant to fit on one screen, with short rows and one-tap choices. The `md` breakpoint is 64rem, not Tailwind's default, and must match `src/hooks/use-mobile.ts`. Phone-only styles use `max-md:`.
- Form fields have no separate label. The name shows inside the field, and on its border once filled in. Reuse `TextField`, `SearchSelect`, `SearchMultiSelect`, `QuickPick` and `PlacePicker` from `src/components/`.
- In list rows the whole row is the tap target (`RowLink` / `RowButton`). The row must be `relative`, and other buttons in it need `relative z-10`.
- `src/components/ui/` is shadcn with local changes, such as `CloseOnBack`, which makes Android's back button close popups. Don't overwrite these files with the shadcn CLI.
- UI text and code comments are in short, plain English.
