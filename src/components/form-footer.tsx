import { XIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { SaveButton } from "@/components/save-button";
import { Button } from "@/components/ui/button";

/**
 * The end of a full page form: something useful on the left, then cancel and
 * save. On phones it stays at the bottom of the screen, in place of the menu.
 */
export function FormFooter({
  saveLabel,
  cancelHref,
  pending,
  children,
}: {
  saveLabel: string;
  cancelHref: string;
  pending: boolean;
  children: ReactNode;
}) {
  return (
    <div
      data-slot="form-footer"
      className="flex items-center gap-3 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-20 max-md:border-t max-md:bg-background max-md:p-2"
    >
      <div className="flex-1">{children}</div>
      <Button variant="outline" size="icon-lg" className="w-12 pointer-coarse:w-12" asChild>
        <Link href={cancelHref} aria-label="Cancel" title="Cancel">
          <XIcon />
        </Link>
      </Button>
      <SaveButton label={saveLabel} pending={pending} />
    </div>
  );
}
