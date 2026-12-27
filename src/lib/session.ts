import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/lib/auth";

export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

/** Call this first in every protected page, data query and server action. */
export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/login");
  return session.user;
}
