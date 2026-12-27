"use client";

import { PhoneCallIcon } from "lucide-react";
import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";

import { PlaceFields } from "@/components/place-fields";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toDateTimeInput } from "@/lib/dates";
import { logCall } from "@/server/truck-actions";

const NO_PLACE = { division: "", district: "" };

export function LogCallDialog({
  truckId,
  driverName,
}: {
  truckId: string;
  driverName: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState("");
  const [place, setPlace] = useState(NO_PLACE);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onOpenChange(next: boolean) {
    if (next) {
      setNow(toDateTimeInput(new Date()));
      setPlace(NO_PLACE);
      setError(null);
    }
    setOpen(next);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        const result = await logCall(truckId, formData);
        if (result.error) {
          setError(result.error);
          return;
        }
        toast.success("Call saved");
        setOpen(false);
      } catch {
        setError("Could not save the call. Please try again.");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <PhoneCallIcon />
          Log call
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Log a call</DialogTitle>
          <DialogDescription>
            {driverName ? `${driverName}. ` : ""}Leave the location empty if the driver
            did not share it.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="calledAt">Called at</FieldLabel>
              <Input
                id="calledAt"
                name="calledAt"
                type="datetime-local"
                defaultValue={now}
                required
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <PlaceFields
                divisionName="division"
                districtName="district"
                value={place}
                onChange={setPlace}
              />
            </div>
            <Field>
              <FieldLabel htmlFor="area">City or area</FieldLabel>
              <Input id="area" name="area" maxLength={200} />
            </Field>
            <Field>
              <FieldLabel htmlFor="note">Note</FieldLabel>
              <Input
                id="note"
                name="note"
                maxLength={500}
                placeholder="Free tomorrow, no answer…"
              />
            </Field>
            {error && <FieldError>{error}</FieldError>}
            <DialogFooter>
              <Button type="submit" disabled={pending}>
                {pending ? "Saving…" : "Save call"}
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}
