"use client";

import { Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";

import { ConfirmDelete } from "@/components/confirm-delete";
import { Button } from "@/components/ui/button";
import { plural } from "@/lib/plural";
import { deleteClient } from "@/server/client-actions";

export function DeleteClientButton({
  id,
  name,
  chalanCount,
  redirectTo,
}: {
  id: number;
  name: string;
  chalanCount: number;
  /** Where to go afterwards. Stays on the same page when not set. */
  redirectTo?: string;
}) {
  const router = useRouter();

  return (
    <ConfirmDelete
      title={`Delete ${name}?`}
      description={
        chalanCount > 0
          ? `${plural(chalanCount, "chalan")} will stay, but no longer show this client. This can't be undone.`
          : "This can't be undone."
      }
      onConfirm={async () => {
        await deleteClient(id);
        if (redirectTo) router.replace(redirectTo);
        router.refresh();
      }}
      trigger={
        <Button variant="ghost" size="icon" aria-label={`Delete ${name}`}>
          <Trash2Icon />
        </Button>
      }
    />
  );
}
