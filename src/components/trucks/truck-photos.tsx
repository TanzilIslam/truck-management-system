"use client";

import { ImagePlusIcon, Trash2Icon } from "lucide-react";
import Image from "next/image";
import { useRef, useTransition, type ChangeEvent } from "react";
import { toast } from "sonner";

import { ConfirmDelete } from "@/components/confirm-delete";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    startTransition(async () => {
      let added = 0;
      for (const file of files) {
        try {
          const formData = new FormData();
          formData.set("file", await shrinkPhoto(file), "photo.jpg");
          const { error } = await addTruckFile(truckId, kind, formData);
          if (error) toast.error(`${file.name}: ${error}`);
          else added++;
        } catch {
          toast.error(`${file.name}: could not be uploaded. Is it a photo?`);
        }
      }
      if (added > 0) toast.success(added === 1 ? "Photo added" : `${added} photos added`);
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardAction>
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
            disabled={pending}
            onClick={() => input.current?.click()}
          >
            <ImagePlusIcon />
            {pending ? "Uploading…" : "Add photos"}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {pathnames.length === 0 ? (
          <p className="text-sm text-muted-foreground">No photos yet.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {pathnames.map((pathname, i) => (
              <li key={pathname} className="relative aspect-square overflow-hidden rounded-lg border bg-muted">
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
                      className="absolute top-1.5 right-1.5"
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
      </CardContent>
    </Card>
  );
}
