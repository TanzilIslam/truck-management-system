# Samanta Transport: Truck Management System

Next.js, TypeScript, shadcn/ui, Drizzle, Neon, Better Auth. One admin user.

## Setup

1. `pnpm install`
2. Copy `.env.example` to `.env.local` and fill it in.
3. `pnpm db:migrate` creates the tables.
4. `pnpm admin:set` creates the admin, or resets its email and password.
5. `pnpm dev`

## Deploy to Vercel

Add `DATABASE_URL`, `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` in the project
settings, and connect a **private** Vercel Blob store (it adds its own token). Run `pnpm db:migrate` from your computer when the schema changes.

## Changing the database

Edit `src/db/schema.ts`, run `pnpm db:generate`, check the SQL in `drizzle/`,
then run `pnpm db:migrate`.

## Moving the old data

Run once, from your computer. It only reads from Supabase.

1. Fill in the three `SUPABASE_` values and `BLOB_READ_WRITE_TOKEN` in
   `.env.local`, and run `pnpm db:migrate`.
2. `pnpm migrate:old` is a test. It tries everything and saves nothing.
3. `pnpm migrate:old --save` copies the photos and saves the data. The new
   database must not have any trucks, clients or chalans yet.
4. Check the app, then remove the `SUPABASE_` values from `.env.local`.
