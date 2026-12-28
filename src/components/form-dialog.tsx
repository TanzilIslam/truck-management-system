"use client";

import { Trash2Icon } from "lucide-react";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { ConfirmDelete } from "@/components/confirm-delete";
import { SaveButton } from "@/components/save-button";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import type { FieldErrors, SaveResult } from "@/lib/form-schema";

/** A popup form. It closes when saved, and shows field errors when not. */
export function FormDialog({
  trigger,
  title,
  action,
  remove,
  children,
}: {
  trigger: ReactNode;
  title: string;
  action: (formData: FormData) => Promise<SaveResult>;
  /** Adds a delete button. */
  remove?: { name: string; description: string; action: () => Promise<void> };
  children: (errors: FieldErrors) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, startTransition] = useTransition();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setErrors({});
    startTransition(async () => {
      try {
        const result = await action(formData);
        if (result.errors) {
          setErrors(result.errors);
          return;
        }
        toast.success("Saved");
        setOpen(false);
      } catch {
        toast.error("Could not save. Please try again.");
      }
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setErrors({});
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit}>
          <FieldGroup>
            {children(errors)}
            <DialogFooter className="justify-end">
              {remove && (
                <div className="flex-1">
                  <ConfirmDelete
                    title={`Delete ${remove.name}?`}
                    description={remove.description}
                    onConfirm={remove.action}
                    trigger={
                      <Button
                        variant="outline"
                        size="icon-lg"
                        className="w-12 text-destructive pointer-coarse:w-12"
                        aria-label={`Delete ${remove.name}`}
                      >
                        <Trash2Icon />
                      </Button>
                    }
                  />
                </div>
              )}
              <SaveButton label="Save" pending={pending} />
            </DialogFooter>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}
