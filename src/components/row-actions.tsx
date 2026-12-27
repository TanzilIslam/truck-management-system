"use client";

import { PencilIcon, Trash2Icon } from "lucide-react";
import type { ReactNode } from "react";

import { ConfirmDelete } from "@/components/confirm-delete";
import { Button } from "@/components/ui/button";

/** Edit and delete buttons for one row. `edit` receives the pencil button. */
export function RowActions({
  name,
  edit,
  deleteDescription,
  onDelete,
}: {
  name: string;
  edit: (trigger: ReactNode) => ReactNode;
  deleteDescription: string;
  onDelete: () => Promise<void>;
}) {
  return (
    <div className="relative z-10 flex shrink-0 items-center gap-1 pointer-coarse:gap-3">
      {edit(
        <Button variant="ghost" size="icon" aria-label={`Edit ${name}`}>
          <PencilIcon />
        </Button>,
      )}
      <ConfirmDelete
        title={`Delete ${name}?`}
        description={deleteDescription}
        onConfirm={onDelete}
        trigger={
          <Button variant="ghost" size="icon" aria-label={`Delete ${name}`}>
            <Trash2Icon />
          </Button>
        }
      />
    </div>
  );
}
