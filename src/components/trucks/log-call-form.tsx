"use client";

import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";

import { PlaceFields } from "@/components/place-fields";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { HOME, LOCATION_LABELS } from "@/lib/call-status";
import { dayFromNow, toDateTimeInput } from "@/lib/dates";
import { DIVISIONS } from "@/lib/geo";
import { logCall } from "@/server/truck-actions";

const NO_PLACE = { division: "", district: "" };

/** Most drivers are in Bhola or name a division, so these take one tap. */
const QUICK_PLACES = [
  { label: HOME.district, ...HOME },
  ...DIVISIONS.map((division) => ({ label: division, division, district: "" })),
];

const QUICK_ARRIVALS = ["Today", "Tomorrow", "2 days", "3 days"];

/** The content of a dialog. */
export function LogCallForm({
  truckId,
  driverName,
  fits,
  calledAt,
  onDone,
  onCloseAutoFocus,
}: {
  truckId: string;
  driverName: string | null;
  fits: string[];
  calledAt: number;
  onDone: () => void;
  onCloseAutoFocus: (event: Event) => void;
}) {
  const [place, setPlace] = useState(NO_PLACE);
  const [arrivesOn, setArrivesOn] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const isHome = place.district === HOME.district;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const tab = LOCATION_LABELS[isHome ? "in" : arrivesOn ? "coming" : "wait"];
    startTransition(async () => {
      try {
        const result = await logCall(truckId, formData);
        if (result.error) {
          setError(result.error);
          return;
        }
        toast.success(`Call saved. The truck is now under "${tab}".`);
        onDone();
      } catch {
        setError("Could not save the call. Please try again.");
      }
    });
  }

  return (
    <DialogContent onCloseAutoFocus={onCloseAutoFocus}>
      <DialogHeader>
        <DialogTitle>Log a call</DialogTitle>
        <DialogDescription>
          Where is {driverName ?? "the driver"} now? Leave it empty if they did not say.
        </DialogDescription>
      </DialogHeader>
      {fits.length > 0 && (
        <div className="rounded-lg bg-muted px-3 py-2 text-sm">
          <p className="text-muted-foreground">Orders to ask about</p>
          <p className="font-medium">{fits.join(", ")}</p>
        </div>
      )}
      <form onSubmit={onSubmit}>
        <FieldGroup>
          <div role="group" aria-label="Quick location" className="grid grid-cols-3 gap-2">
            {QUICK_PLACES.map(({ label, ...quick }) => {
              const selected =
                place.division === quick.division &&
                (quick.district === HOME.district) === isHome;
              return (
                <Button
                  key={label}
                  type="button"
                  size="sm"
                  className="px-1 text-xs"
                  variant={selected ? "default" : "outline"}
                  aria-pressed={selected}
                  onClick={() => setPlace(selected ? NO_PLACE : quick)}
                >
                  {label}
                </Button>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <PlaceFields
              divisionName="division"
              districtName="district"
              value={place}
              onChange={setPlace}
            />
          </div>
          {!isHome && (
            <Field>
              <FieldLabel htmlFor="arrivesOn">Coming to Bhola</FieldLabel>
              <div role="group" aria-label="Quick arrival" className="grid grid-cols-4 gap-2">
                {QUICK_ARRIVALS.map((label, days) => {
                  const day = dayFromNow(days);
                  const selected = arrivesOn === day;
                  return (
                    <Button
                      key={label}
                      type="button"
                      size="sm"
                      className="px-1 text-xs"
                      variant={selected ? "default" : "outline"}
                      aria-pressed={selected}
                      onClick={() => setArrivesOn(selected ? "" : day)}
                    >
                      {label}
                    </Button>
                  );
                })}
              </div>
              <Input
                id="arrivesOn"
                name="arrivesOn"
                type="date"
                value={arrivesOn}
                onChange={(e) => setArrivesOn(e.target.value)}
              />
            </Field>
          )}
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
              defaultValue={toDateTimeInput(new Date(calledAt))}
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
  );
}
