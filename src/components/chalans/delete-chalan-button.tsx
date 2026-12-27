"use client";

import { Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";

import { ConfirmDelete } from "@/components/confirm-delete";
import { Button } from "@/components/ui/button";
import { deleteChalan } from "@/server/chalan-actions";

export function DeleteChalanButton({
  id,
  redirectTo,
}: {
  id: number;
  /** Where to go afterwards. Stays on the same page when not set. */
  redirectTo?: string;
}) {
  const router = useRouter();

  return (
    <ConfirmDelete
      title={`Delete chalan #${id}?`}
      description="This can't be undone."
      onConfirm={async () => {
        await deleteChalan(id);
        if (redirectTo) router.replace(redirectTo);
        router.refresh();
      }}
      trigger={
        <Button variant="ghost" size="icon" aria-label={`Delete chalan ${id}`}>
          <Trash2Icon />
        </Button>
      }
    />
  );
}
