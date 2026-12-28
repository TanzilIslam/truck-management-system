import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Buttons at the end of a full page form, main button first. On phones they
 * stay at the bottom of the screen, in place of the menu. A field given as
 * `start` goes on the left, which suits icon buttons.
 */
export function FormFooter({ start, children }: { start?: ReactNode; children: ReactNode }) {
  return (
    <div
      data-slot="form-footer"
      className="flex items-center justify-between gap-2 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-20 max-md:border-t max-md:bg-background max-md:p-2"
    >
      {start}
      <div
        className={cn("flex flex-row-reverse", start ? "gap-3" : "flex-1 gap-2 max-md:*:first:flex-1")}
      >
        {children}
      </div>
    </div>
  );
}
