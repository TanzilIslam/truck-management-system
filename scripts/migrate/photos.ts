import { list, put } from "@vercel/blob";
import sharp from "sharp";

import type { OldData, OldFile } from "./read-old";

const KINDS = { "truck-images": "image", "truck-documents": "document" } as const;
type Folder = keyof typeof KINDS;

export type Photo = OldFile & { truckId: string; kind: "image" | "document"; relinked: boolean };

/** Finds the truck of each file: by the truck's saved links, then by file name. */
export function matchPhotos({ trucks, files }: Pick<OldData, "trucks" | "files">) {
  const byLink = new Map<string, { truckId: string; order: number }>();
  let links = 0;
  for (const truck of trucks) {
    for (const link of [...(truck.truck_images ?? []), ...(truck.truck_document_images ?? [])]) {
      links++;
      const path = /(truck-images|truck-documents)\/[^/?]+/.exec(link)?.[0];
      if (path) byLink.set(decodeURIComponent(path), { truckId: truck.id, order: links });
    }
  }

  const truckIds = new Set(trucks.map((t) => t.id));
  const photos: (Photo & { order: number })[] = [];
  const unmatched: string[] = [];
  for (const file of files) {
    const [folder, name = ""] = file.path.split("/");
    const link = byLink.get(file.path);
    const truckId = link?.truckId ?? name.slice(0, 36).toLowerCase();
    if (!(folder in KINDS) || !truckIds.has(truckId)) {
      unmatched.push(file.path);
      continue;
    }
    photos.push({
      ...file,
      truckId,
      kind: KINDS[folder as Folder],
      relinked: !link,
      order: link?.order ?? Infinity,
    });
  }
  // Same order as in the old app, then the relinked ones.
  photos.sort((a, b) => (a.order === b.order ? 0 : a.order - b.order));
  const linked = photos.filter((p) => !p.relinked).length;
  return { photos: photos as Photo[], unmatched, brokenLinks: links - linked };
}

export type Storage = { url: string; key: string };

export async function download({ url, key }: Storage, path: string) {
  const address = new URL(
    `/storage/v1/object/samanta/${path.split("/").map(encodeURIComponent).join("/")}`,
    url,
  );
  const headers: Record<string, string> = { apikey: key };
  // Old style keys are tokens and go here too. The new sb_secret_ keys do not.
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  const response = await fetch(address, { headers, signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error(`Supabase answered ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

/** The same size and format as photos added in the app. Other files stay as they are. */
async function shrink(bytes: Buffer, photo: Photo) {
  try {
    const body = await sharp(bytes)
      .rotate()
      .resize(2000, 2000, { fit: "inside", withoutEnlargement: true })
      .flatten({ background: "white" })
      .webp({ quality: 80 })
      .toBuffer();
    return { body, extension: "webp", contentType: "image/webp" };
  } catch {
    const extension = /\.(\w{1,5})$/.exec(photo.path)?.[1].toLowerCase() ?? "bin";
    const contentType = photo.type ?? "application/octet-stream";
    return { body: bytes, extension, contentType };
  }
}

async function withRetry<T>(run: () => Promise<T>) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await run();
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }
}

async function uploadedPaths() {
  const paths = new Map<string, string>();
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: "trucks/", cursor });
    for (const { pathname } of page.blobs) paths.set(pathname.replace(/\.\w+$/, ""), pathname);
    cursor = page.cursor;
  } while (cursor);
  return paths;
}

/**
 * Copies photos to Vercel Blob. The names come from the old file IDs, so a
 * second run continues where the first one stopped and never makes copies.
 */
export async function copyPhotos(storage: Storage, photos: Photo[]) {
  const uploaded = await uploadedPaths();
  const newPaths = new Map<Photo, string>();
  const failed: string[] = [];
  const keptAsIs: string[] = [];
  let done = 0;

  const queue = [...photos];
  const work = async () => {
    for (let photo = queue.shift(); photo; photo = queue.shift()) {
      const base = `trucks/${photo.truckId}/${photo.kind}-${photo.id}`;
      try {
        let path = uploaded.get(base);
        if (!path) {
          const current = photo;
          const bytes = await withRetry(() => download(storage, current.path));
          const { body, extension, contentType } = await shrink(bytes, photo);
          path = `${base}.${extension}`;
          const target = path;
          await withRetry(() =>
            put(target, body, { access: "private", contentType, allowOverwrite: true }),
          );
        }
        if (!/\.(webp|jpg)$/.test(path)) keptAsIs.push(path);
        newPaths.set(photo, path);
      } catch (error) {
        failed.push(`${photo.path}: ${error instanceof Error ? error.message : error}`);
      }
      done++;
      if (done % 20 === 0 || done === photos.length) console.log(`  ${done} of ${photos.length}`);
    }
  };
  await Promise.all(Array.from({ length: 4 }, work));

  const pathsOf = (truckId: string, kind: Photo["kind"]) =>
    photos
      .filter((p) => p.truckId === truckId && p.kind === kind)
      .map((p) => newPaths.get(p))
      .filter((path) => path !== undefined);
  return { pathsOf, failed, keptAsIs };
}
