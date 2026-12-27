/**
 * Creates the single admin, or updates its email and password if it exists.
 * Reads ADMIN_EMAIL and ADMIN_PASSWORD from .env.local. Run: pnpm admin:set
 */
import { randomUUID } from "node:crypto";

import { hashPassword } from "better-auth/crypto";
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/node-postgres";
import { z } from "zod";

import { account, session, user } from "../src/db/schema";

config({ path: [".env.local", ".env"], quiet: true });

const env = z
  .object({
    DATABASE_URL: z.string().min(1),
    ADMIN_EMAIL: z.email().toLowerCase(),
    ADMIN_PASSWORD: z.string().min(12).max(128),
  })
  .safeParse(process.env);

async function main() {
  if (!env.success) {
    console.error(z.prettifyError(env.error));
    process.exitCode = 1;
    return;
  }

  const { DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD } = env.data;
  const password = await hashPassword(ADMIN_PASSWORD);
  const db = drizzle(DATABASE_URL);

  try {
    await db.transaction(async (tx) => {
      const now = new Date();
      const [existing] = await tx.select({ id: user.id }).from(user).limit(1);
      const userId = existing?.id ?? randomUUID();

      if (existing) {
        await tx.update(user).set({ email: ADMIN_EMAIL, updatedAt: now });
        // Log out everywhere and replace the old password.
        await tx.delete(session);
        await tx.delete(account);
      } else {
        await tx
          .insert(user)
          .values({ id: userId, name: "Admin", email: ADMIN_EMAIL, emailVerified: true });
      }

      await tx.insert(account).values({
        id: randomUUID(),
        accountId: userId,
        providerId: "credential",
        userId,
        password,
        updatedAt: now,
      });
    });
    console.log(`Admin ready: ${ADMIN_EMAIL}`);
  } finally {
    await db.$client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
