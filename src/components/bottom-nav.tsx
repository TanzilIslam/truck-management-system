"use client";

import { MenuIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { NAV_ITEMS } from "@/components/nav-items";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

const ITEM =
  "group flex flex-1 touch-manipulation flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-medium text-muted-foreground outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset select-none data-active:font-semibold data-active:text-primary";

const ICON =
  "size-5.5 transition-transform group-active:scale-90 group-data-active:stroke-[2.25]";

/** The phone menu. Form pages show their save buttons in its place. */
export function BottomNav() {
  const pathname = usePathname();
  const { openMobile, setOpenMobile } = useSidebar();
  const items = NAV_ITEMS.filter((item) => item.onPhone);
  const current = items.find((item) => pathname.startsWith(item.href));

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 rounded-t-2xl border-t bg-background/95 px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgb(0_0_0/0.06)] backdrop-blur-md group-has-data-[slot=form-footer]/sidebar-wrapper:hidden md:hidden"
    >
      <div className="mx-auto flex h-15 max-w-md">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={item === current ? "page" : undefined}
            data-active={item === current || undefined}
            className={ITEM}
          >
            <item.icon className={ICON} />
            {item.title}
          </Link>
        ))}
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={openMobile}
          onClick={() => setOpenMobile(true)}
          data-active={!current || undefined}
          className={cn(ITEM, "cursor-pointer")}
        >
          <MenuIcon className={ICON} />
          More
        </button>
      </div>
    </nav>
  );
}
