import "server-only";

import { asc } from "drizzle-orm";

import { db } from "@/db";
import { mokams } from "@/db/schema";
import { requireAdmin } from "@/lib/session";

export async function getMokams() {
  await requireAdmin();
  return db.select().from(mokams).orderBy(asc(mokams.name), asc(mokams.id));
}

export type MokamItem = Awaited<ReturnType<typeof getMokams>>[number];
