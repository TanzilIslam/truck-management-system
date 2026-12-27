"use client";

import { MapPinIcon, PhoneCallIcon } from "lucide-react";
import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";

import { CallButton } from "@/components/phone-link";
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

const BHOLA = { division: "Barishal", district: "Bhola" };

/**
 * The call and log buttons. Calling also opens the log, so it is ready when
 * coming back from the phone app.
 */
export function LogCallDialog({
  truckId,
  driverName,
  phone,
  callFirst,
}: {
  truckId: string;
  driverName: string | null;
  phone: string | null;
  /** Makes calling the main button. */
  callFirst: boolean;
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
      <CallButton
        phone={phone}
        variant={callFirst ? "default" : "outline"}
        onClick={() => onOpenChange(true)}
      />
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
            Where is {driverName ?? "the driver"} now? Leave it empty if they did not say.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit}>
          <FieldGroup>
            <Button
              type="button"
              variant={place.district === BHOLA.district ? "default" : "outline"}
              aria-pressed={place.district === BHOLA.district}
              onClick={() =>
                setPlace(place.district === BHOLA.district ? NO_PLACE : BHOLA)
              }
            >
              <MapPinIcon />
              In Bhola
            </Button>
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
