"use client";

import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";

import { PhoneLink } from "@/components/phone-link";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { HOME, LOCATION_LABELS } from "@/lib/call-status";
import { dayFromNow, toDateTimeInput } from "@/lib/dates";
import { DIVISIONS, districtsOf } from "@/lib/geo";
import { logCall } from "@/server/truck-actions";

const NO_PLACE = { division: "", district: "" };

const QUICK_ARRIVALS = ["Today", "Tomorrow", "2 days", "3 days"];

/** The content of a dialog. */
export function LogCallForm({
  truckId,
  driverName,
  phone,
  calledAt,
  onDone,
  onCloseAutoFocus,
}: {
  truckId: string;
  driverName: string | null;
  phone: string | null;
  calledAt: number;
  onDone: () => void;
  onCloseAutoFocus: (event: Event) => void;
}) {
  const [place, setPlace] = useState(NO_PLACE);
  const [arrivesOn, setArrivesOn] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const isHome = place.district === HOME.district;

  /** The district decides the division. */
  function onDistrictChange(district: string) {
    const division = DIVISIONS.find((name) => districtsOf(name).includes(district));
    setPlace({ district, division: division ?? "" });
  }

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
    <DialogContent aria-describedby={undefined} onCloseAutoFocus={onCloseAutoFocus}>
      <DialogHeader>
        <DialogTitle>{driverName ?? "Driver"}</DialogTitle>
        {phone && (
          <div className="text-sm">
            <PhoneLink phone={phone} />
          </div>
        )}
      </DialogHeader>
      <form onSubmit={onSubmit}>
        <FieldGroup>
          <div className="grid grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor="district">District</FieldLabel>
              <NativeSelect
                id="district"
                name="district"
                className="w-full"
                value={place.district}
                onChange={(e) => onDistrictChange(e.target.value)}
              >
                <NativeSelectOption value="">Not set</NativeSelectOption>
                {/* First, because it is the most common answer. */}
                <NativeSelectOption value={HOME.district}>{HOME.district}</NativeSelectOption>
                {DIVISIONS.map((division) => (
                  <NativeSelectOptGroup key={division} label={division}>
                    {districtsOf(division)
                      .filter((district) => district !== HOME.district)
                      .map((district) => (
                        <NativeSelectOption key={district} value={district}>
                          {district}
                        </NativeSelectOption>
                      ))}
                  </NativeSelectOptGroup>
                ))}
              </NativeSelect>
            </Field>
            <Field>
              <FieldLabel htmlFor="division">Division</FieldLabel>
              <NativeSelect
                id="division"
                name="division"
                className="w-full"
                value={place.division}
                onChange={(e) => setPlace({ division: e.target.value, district: "" })}
              >
                <NativeSelectOption value="">Not set</NativeSelectOption>
                {DIVISIONS.map((division) => (
                  <NativeSelectOption key={division} value={division}>
                    {division}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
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
