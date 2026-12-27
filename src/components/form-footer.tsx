import type { ReactNode } from "react";

/**
 * Buttons at the end of a full page form, main button first. On phones they
 * stay at the bottom of the screen, in place of the menu.
 */
export function FormFooter({ children }: { children: ReactNode }) {
  return (
    <div
      data-slot="form-footer"
      className="flex flex-row-reverse gap-2 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-20 max-md:border-t max-md:bg-background max-md:p-2 max-md:*:first:flex-1"
    >
      {children}
    </div>
  );
}
