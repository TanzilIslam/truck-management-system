import { get } from "@vercel/blob";

import { getSession } from "@/lib/session";

/** Serves private files from Vercel Blob to the logged-in admin only. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/files/[...path]">,
) {
  if (!(await getSession())) return new Response(null, { status: 401 });

  const { path } = await params;
  const pathname = path.join("/");
  if (!pathname.startsWith("trucks/") || path.includes("..")) {
    return new Response(null, { status: 404 });
  }

  const file = await get(pathname, { access: "private" });
  if (!file?.stream) return new Response(null, { status: 404 });

  return new Response(file.stream, {
    headers: {
      "Content-Type": file.blob.contentType,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      // Files never change: each upload gets a new name.
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
