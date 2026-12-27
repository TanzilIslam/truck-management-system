"use client";

import { MenuIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { NAV_ITEMS } from "@/components/nav-items";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

const ITEM = "flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px]";
const ACTIVE = "font-semibold text-primary";
const INACTIVE = "text-muted-foreground";

/** The phone menu. Form pages show their save buttons in its place. */
export function BottomNav() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const items = NAV_ITEMS.filter((item) => item.onPhone);
  const current = items.find((item) => pathname.startsWith(item.href));

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 flex h-14 border-t bg-background group-has-data-[slot=form-footer]/sidebar-wrapper:hidden md:hidden"
    >
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item === current ? "page" : undefined}
          className={cn(ITEM, item === current ? ACTIVE : INACTIVE)}
        >
          <item.icon className="size-5" />
          {item.title}
        </Link>
      ))}
      <button
        type="button"
        onClick={() => setOpenMobile(true)}
        className={cn(ITEM, current ? INACTIVE : ACTIVE)}
      >
        <MenuIcon className="size-5" />
        More
      </button>
    </nav>
  );
}
