import { PhoneIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

function telUrl(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function PhoneLink({ phone }: { phone: string | null }) {
  if (!phone) return null;
  return (
    <a
      href={telUrl(phone)}
      className="relative z-10 inline-flex items-center gap-1 text-primary hover:underline pointer-coarse:min-h-11"
    >
      <PhoneIcon className="size-3.5" />
      {phone}
    </a>
  );
}

/** A big call button for phones. Larger screens show the number instead. */
export function CallButton({
  phone,
  variant,
  onClick,
}: {
  phone: string | null;
  variant?: "default" | "outline";
  onClick?: () => void;
}) {
  if (!phone) return null;
  return (
    <Button variant={variant} className="md:hidden" asChild>
      <a href={telUrl(phone)} onClick={onClick}>
        <PhoneIcon />
        Call
      </a>
    </Button>
  );
}
