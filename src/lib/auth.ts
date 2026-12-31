import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import { db } from "@/db";
import * as schema from "@/db/schema";
import { COOKIE_PREFIX } from "@/lib/auth-cookie";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  advanced: { cookiePrefix: COOKIE_PREFIX },
  // The single admin is created with `pnpm admin:set`, never from the web.
  emailAndPassword: { enabled: true, disableSignUp: true },
  // Stored in the database because serverless instances do not share memory.
  rateLimit: {
    enabled: true,
    storage: "database",
    customRules: { "/sign-in/email": { window: 60, max: 5 } },
  },
});
