import { PhoneIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { splitPhones, telUrl } from "@/lib/phone";

export function PhoneLink({ phone }: { phone: string | null }) {
  const links = splitPhones(phone).map((number) => (
    <a
      key={number}
      href={telUrl(number)}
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
  onClick,
}: {
  phone: string | null;
  variant?: "default" | "outline";
  onClick?: () => void;
}) {
  const [number] = splitPhones(phone);
  if (!number) return null;
  return (
    <Button variant={variant} className="md:hidden" asChild>
      <a href={telUrl(number)} onClick={onClick}>
        <PhoneIcon />
        Call
      </a>
    </Button>
  );
}
