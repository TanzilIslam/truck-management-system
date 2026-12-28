import { ChevronDownIcon } from "lucide-react";
import type { ReactNode } from "react";

/** Hides fields until they are needed. Hidden fields are still saved. */
export function Disclosure({
  label,
  preview,
  open,
  children,
}: {
  label: string;
  /** What is inside, shown while it is closed. */
  preview?: string;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details open={open} className="group">
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-md text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:min-h-9 [&::-webkit-details-marker]:hidden">
        {label}
        <span className="min-w-0 flex-1 truncate text-right font-normal text-muted-foreground group-open:invisible">
          {preview}
        </span>
        <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground group-open:rotate-180" />
      </summary>
      <div className="pt-2">{children}</div>
    </details>
  );
}
