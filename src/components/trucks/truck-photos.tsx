"use client";

import { ImagePlusIcon, Trash2Icon } from "lucide-react";
import Image from "next/image";
import { useRef, useTransition, type ChangeEvent } from "react";
import { toast } from "sonner";

import { ConfirmDelete } from "@/components/confirm-delete";
import { Button } from "@/components/ui/button";
import { MAX_PHOTOS } from "@/lib/options";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { addTruckFile, removeTruckFile, type TruckFileKind } from "@/server/truck-actions";

export function TruckPhotos({
  truckId,
  kind,
  title,
  pathnames,
}: {
  truckId: string;
  kind: TruckFileKind;
  title: string;
  pathnames: string[];
}) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  // Trucks from the old system can have more than the limit.
  const room = Math.max(0, MAX_PHOTOS - pathnames.length);

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const chosen = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (chosen.length === 0) return;
    const files = chosen.slice(0, room);
    if (files.length < chosen.length) {
      toast.error(`Only ${MAX_PHOTOS} are allowed, so ${chosen.length - files.length} not added`, {
        duration: 6000,
      });
    }

    startTransition(async () => {
      let added = 0;
      for (const file of files) {
        try {
          const formData = new FormData();
          formData.set("file", await shrinkPhoto(file), "photo");
          const { error } = await addTruckFile(truckId, kind, formData);
          if (error) toast.error(`${file.name}: ${error}`, { duration: 6000 });
          else added++;
        } catch {
          toast.error(`${file.name}: could not be uploaded. Is it a photo?`, { duration: 6000 });
        }
      }
      if (added > 0) toast.success(added === 1 ? "Photo added" : `${added} photos added`);
    });
  }

  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-medium">
          {title}{" "}
          <span className="text-sm font-normal text-muted-foreground">
            {pathnames.length}/{MAX_PHOTOS}
          </span>
        </h2>
        <input
          ref={input}
          type="file"
          accept="image/*"
          multiple
          hidden
          aria-label={`Add to ${title}`}
          onChange={onChange}
        />
        <Button
          variant="outline"
          size="sm"
          aria-label={pending ? undefined : `Add ${title.toLowerCase()}`}
          disabled={pending || room === 0}
          onClick={() => input.current?.click()}
        >
          <ImagePlusIcon />
          {pending ? "Uploading…" : "Add"}
        </Button>
      </div>
      {pathnames.length > 0 && (
        // One row to swipe, up to the edge of the card.
        <ul className="-mx-(--card-spacing) flex gap-2 overflow-x-auto px-(--card-spacing) max-md:[scrollbar-width:none]">
          {pathnames.map((pathname, i) => (
            <li key={pathname} className="relative size-28 flex-none overflow-hidden rounded-lg border bg-muted md:size-36">
              <a href={`/api/files/${pathname}`} target="_blank" rel="noreferrer">
                {/* The image optimizer has no login session, so it can't load private files. */}
                <Image
                  src={`/api/files/${pathname}`}
                  alt={`${title} ${i + 1}`}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </a>
              <ConfirmDelete
                title="Delete this photo?"
                description="This can't be undone."
                onConfirm={() => removeTruckFile(truckId, kind, pathname)}
                trigger={
                  <Button
                    variant="secondary"
                    size="icon-sm"
                    className="absolute top-1 right-1"
                    aria-label={`Delete ${title} ${i + 1}`}
                  >
                    <Trash2Icon />
                  </Button>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
