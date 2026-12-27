"use client";

import { Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";

import { ConfirmDelete } from "@/components/confirm-delete";
import { Button } from "@/components/ui/button";
import { deleteTruck } from "@/server/truck-actions";

export function DeleteTruckButton({
  id,
  name,
  redirectTo,
}: {
  id: string;
  name: string;
  /** Where to go afterwards. Stays on the same page when not set. */
  redirectTo?: string;
}) {
  const router = useRouter();

  return (
    <ConfirmDelete
      title={`Delete ${name}?`}
      description="Its call history and photos are deleted too. Chalans stay, but no longer show this truck. To keep everything, edit the truck and turn off Active instead."
      onConfirm={async () => {
        await deleteTruck(id);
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
