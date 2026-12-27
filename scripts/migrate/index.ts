/**
 * Moves everything from the old Supabase project to Neon and Vercel Blob.
 *
 *   pnpm migrate:old           Test: tries it all, then undoes it. Saves nothing.
 *   pnpm migrate:old --save    Copies the photos and saves the data.
 *
 * Supabase is only read. If anything goes wrong, no data is saved and it is
 * safe to run again. Add --skip-bad-photos to go on without photos that can't
 * be copied.
 */
import { list } from "@vercel/blob";
import { config } from "dotenv";
import { getTableName, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { z } from "zod";

import { chalans, clients, mokams, products, truckCalls, trucks } from "../../src/db/schema";
import { convert, type NewRows } from "./convert";
import { copyPhotos, download, matchPhotos } from "./photos";
import { readOldData, type OldData } from "./read-old";

config({ path: [".env.local", ".env"], quiet: true });

const FLAGS = ["--save", "--skip-bad-photos"];
const MONEY = ["charge", "advanced", "commission", "due"] as const;
// Parents first, because chalans and calls point to the others.
const TABLES = { trucks, truckCalls, products, mokams, clients, chalans };

class TestFinished extends Error {}

type Db = ReturnType<typeof drizzle>;
type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

async function countRows(db: Db | Tx) {
  const counts: Record<string, number> = {};
  for (const [name, table] of Object.entries(TABLES)) counts[name] = await db.$count(table);
  return counts;
}

/** The same totals from the old rows and from the new database. */
function oldTotals(old: OldData, rows: NewRows) {
  const totals: Record<string, number> = {
    trucks: old.trucks.length,
    truckCalls: rows.truckCalls.length,
    products: old.products.length,
    mokams: old.mokams.length,
    clients: old.clients.length,
    chalans: old.chalans.length,
    "chalans with a truck": old.chalans.filter((c) => c.truck_id).length,
    "chalans with a client": old.chalans.filter((c) => c.client_id).length,
    "chalans with a product": old.chalans.filter((c) => c.product_id).length,
    "chalans with a date": old.chalans.filter((c) => c.date).length,
  };
  for (const name of MONEY) {
    totals[`${name} total (taka)`] = old.chalans.reduce((sum, c) => sum + (c[`${name}_amount`] ?? 0), 0);
  }
  return totals;
}

async function newTotals(tx: Tx) {
  const { rows } = await tx.execute<Record<string, string>>(sql`
    select count(truck_id) as "chalans with a truck",
           count(client_id) as "chalans with a client",
           count(product_id) as "chalans with a product",
           count(date) as "chalans with a date",
           coalesce(sum(charge_amount), 0) as "charge total (taka)",
           coalesce(sum(advanced_amount), 0) as "advanced total (taka)",
           coalesce(sum(commission_amount), 0) as "commission total (taka)",
           coalesce(sum(due_amount), 0) as "due total (taka)"
    from ${chalans}`);
  const sums = Object.entries(rows[0]).map(([name, value]) => [name, Number(value)]);
  return { ...(await countRows(tx)), ...Object.fromEntries(sums) } as Record<string, number>;
}

async function insertAll(tx: Tx, rows: NewRows) {
  const inParts = async <T>(all: T[], insert: (part: T[]) => PromiseLike<unknown>) => {
    for (let i = 0; i < all.length; i += 500) await insert(all.slice(i, i + 500));
  };
  await inParts(rows.trucks, (part) => tx.insert(trucks).values(part));
  await inParts(rows.truckCalls, (part) => tx.insert(truckCalls).values(part));
  await inParts(rows.products, (part) => tx.insert(products).values(part));
  await inParts(rows.mokams, (part) => tx.insert(mokams).values(part));
  await inParts(rows.clients, (part) => tx.insert(clients).values(part));
  await inParts(rows.chalans, (part) => tx.insert(chalans).values(part));
}

/** New records must get IDs after the old ones. */
async function continueIds(tx: Tx) {
  for (const table of [products, clients, chalans]) {
    await tx.execute(sql`
      select setval(pg_get_serial_sequence(${getTableName(table)}, 'id'), max(id))
      from ${table} having max(id) is not null`);
  }
}

function printList(title: string, items: string[]) {
  if (items.length === 0) return;
  console.log(`\n${title}`);
  for (const item of items) console.log(`  - ${item}`);
}

async function main() {
  const args = process.argv.slice(2);
  const unknown = args.filter((arg) => !FLAGS.includes(arg));
  if (unknown.length > 0) throw new Error(`Unknown option: ${unknown.join(", ")}`);
  const save = args.includes("--save");

  const env = z
    .object({
      DATABASE_URL: z.string().min(1),
      DATABASE_URL_UNPOOLED: z.string().optional(),
      BLOB_READ_WRITE_TOKEN: z.string().min(1),
      SUPABASE_DB_URL: z.string().min(1),
      SUPABASE_URL: z.url(),
      SUPABASE_SECRET_KEY: z.string().min(1),
    })
    .safeParse(process.env);
  if (!env.success) throw new Error(`Check .env.local:\n${z.prettifyError(env.error)}`);
  const storage = { url: env.data.SUPABASE_URL, key: env.data.SUPABASE_SECRET_KEY };

  console.log(save ? "SAVING to the new database.\n" : "TEST. Nothing will be saved.\n");
  const db = drizzle(env.data.DATABASE_URL_UNPOOLED || env.data.DATABASE_URL);
  try {
    const { rows: found } = await db.execute(sql`select to_regclass('public.chalans') as name`);
    if (!found[0].name) throw new Error("The new database has no tables yet. Run pnpm db:migrate first.");
    const existing = Object.entries(await countRows(db)).filter(([, count]) => count > 0);
    if (existing.length > 0) {
      const counts = existing.map(([name, count]) => `${count} ${name}`).join(", ");
      throw new Error(`The new database is not empty: ${counts}. Nothing was changed.`);
    }

    console.log("Reading the old database…");
    const old = await readOldData(env.data.SUPABASE_DB_URL);
    const { rows, checkins, notes } = convert(old);
    const { photos, unmatched, brokenLinks } = matchPhotos(old);

    if (save) {
      console.log(`Copying ${photos.length} photos…`);
      const { pathsOf, failed, keptAsIs } = await copyPhotos(storage, photos);
      printList("Photos that could not be copied:", failed);
      if (failed.length > 0 && !args.includes("--skip-bad-photos")) {
        throw new Error("Some photos failed, so no data was saved. Run it again to retry only those.");
      }
      printList("Copied, but not a photo that can be shown in the app:", keptAsIs);
      for (const truck of rows.trucks) {
        truck.truckImages = pathsOf(truck.id, "image");
        truck.truckDocumentImages = pathsOf(truck.id, "document");
      }
    } else {
      console.log("Checking access to the photos…");
      await list({ limit: 1 });
      if (photos.length > 0) await download(storage, photos[0].path);
    }

    console.log("Writing to the new database…");
    const expected = oldTotals(old, rows);
    await db
      .transaction(async (tx) => {
        await insertAll(tx, rows);
        const actual = await newTotals(tx);
        console.table(
          Object.fromEntries(
            Object.keys(expected).map((name) => [
              name,
              { old: expected[name], new: actual[name], ok: expected[name] === actual[name] },
            ]),
          ),
        );
        if (Object.keys(expected).some((name) => expected[name] !== actual[name])) {
          throw new Error("The totals do not match, so nothing was saved.");
        }
        if (!save) throw new TestFinished();
        await continueIds(tx);
      })
      .catch((error) => {
        if (!(error instanceof TestFinished)) throw error;
      });

    const { added, repeated } = checkins;
    console.log(
      `\nCalls: ${rows.truckCalls.length - added} from the call log, ${added} added from the older dates, ${repeated} repeated dates skipped.`,
    );
    console.log(`Photos: ${photos.length} matched to a truck, ${photos.filter((p) => p.relinked).length} of them relinked.`);
    if (brokenLinks > 0) console.log(`${brokenLinks} old photo links point to files that no longer exist.`);
    printList("Files without a truck, not copied (see them in Supabase, Storage, samanta):", unmatched);
    printList("Please look at:", [...notes].map(([message, count]) => `${message} (${count})`));
    console.log(
      save
        ? "\nDone. Everything is saved. Keep the old Supabase project until you have checked the app."
        : "\nThe test passed and nothing was saved. To save for real: pnpm migrate:old --save",
    );
  } finally {
    await db.$client.end();
  }
}

main().catch((error) => {
  // Database errors carry the failed query, which would fill the screen.
  const cause = error instanceof Error && error.cause instanceof Error ? error.cause : error;
  console.error(`\nStopped: ${cause instanceof Error ? cause.message || String(cause) : cause}`);
  process.exitCode = 1;
});
