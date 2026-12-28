import { CheckIcon, LoaderCircleIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

export function SaveButton({ label, pending }: { label: string; pending: boolean }) {
  return (
    <Button
      type="submit"
      size="icon-lg"
      className="w-12 flex-none! pointer-coarse:w-12"
      aria-label={label}
      title={label}
      disabled={pending}
    >
      {pending ? <LoaderCircleIcon className="animate-spin" /> : <CheckIcon />}
    </Button>
  );
}
