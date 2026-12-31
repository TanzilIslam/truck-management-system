import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

import { COOKIE_PREFIX } from "@/lib/auth-cookie";

// Fast redirect only. The real check is requireAdmin() in src/lib/session.ts.
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request, { cookiePrefix: COOKIE_PREFIX })) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api/auth|login|_next/static|_next/image|favicon.ico).*)"],
};
