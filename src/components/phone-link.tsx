import { PhoneIcon } from "lucide-react";

export function PhoneLink({ phone }: { phone: string | null }) {
  if (!phone) return null;
  return (
    <a
      href={`tel:${phone.replace(/[^\d+]/g, "")}`}
      className="inline-flex items-center gap-1 text-blue-700 hover:underline"
    >
      <PhoneIcon className="size-3.5" />
      {phone}
    </a>
  );
}
