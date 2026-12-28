import { PhoneIcon } from "lucide-react";
import type { MouseEvent } from "react";

import { Button } from "@/components/ui/button";
import { splitPhones, telUrl } from "@/lib/phone";
import { cn } from "@/lib/utils";

type OnClick = (event: MouseEvent<HTMLElement>, number: string) => void;

export function PhoneLink({ phone, onClick }: { phone: string | null; onClick?: OnClick }) {
  const links = splitPhones(phone).map((number) => (
    <a
      key={number}
      href={telUrl(number)}
      onClick={onClick && ((event) => onClick(event, number))}
      className="relative z-10 inline-flex items-center gap-1 font-medium hover:underline pointer-coarse:min-h-8"
    >
      <PhoneIcon className="size-3.5" />
      {number}
    </a>
  ));
  if (links.length < 2) return links[0] ?? phone;
  return <span className="inline-flex flex-wrap gap-x-3">{links}</span>;
}

/** A big call button for phones. Larger screens show the number instead. */
export function CallButton({
  phone,
  variant,
  iconOnly,
  label = "Call",
  className,
  onClick,
}: {
  phone: string | null;
  variant?: "default" | "outline" | "ghost";
  iconOnly?: boolean;
  label?: string;
  className?: string;
  onClick?: OnClick;
}) {
  const [number] = splitPhones(phone);
  if (!number) return null;
  return (
    <Button
      variant={variant}
      size={iconOnly ? "icon" : "default"}
      className={cn("md:hidden", className)}
      asChild
    >
      <a href={telUrl(number)} onClick={onClick && ((event) => onClick(event, number))}>
        <PhoneIcon />
        <span className={iconOnly ? "sr-only" : undefined}>{label}</span>
      </a>
    </Button>
  );
}
