"use client";

import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";

import { PhoneLink } from "@/components/phone-link";
import { ArrivalPicker } from "@/components/trucks/arrival-picker";
import { CallTimePicker } from "@/components/trucks/call-time-picker";
import { NotePicker } from "@/components/trucks/note-picker";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel, FieldTitle } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { HOME, LOCATION_LABELS } from "@/lib/call-status";
import { DIVISIONS, districtsOf } from "@/lib/geo";
import { splitPhones } from "@/lib/phone";
import { logCall } from "@/server/truck-actions";

const NO_PLACE = { division: "", district: "" };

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

  // The one that was called. When there are more, the first.
  const [number] = splitPhones(phone);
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
        <div className="flex items-center gap-3 pr-10">
          <DialogTitle className="min-w-0 break-words">{driverName ?? "Driver"}</DialogTitle>
          {number && (
            <div className="shrink-0 text-sm">
              <PhoneLink phone={number} />
            </div>
          )}
        </div>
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
          <Field>
            <FieldLabel htmlFor="area">City or area</FieldLabel>
            <Input id="area" name="area" maxLength={200} />
          </Field>
          {!isHome && (
            <Field>
              <FieldTitle>Coming to Bhola</FieldTitle>
              <ArrivalPicker value={arrivesOn} onChange={setArrivesOn} />
            </Field>
          )}
          <Field>
            <FieldTitle>Note</FieldTitle>
            <NotePicker />
          </Field>
          {error && <FieldError>{error}</FieldError>}
          <DialogFooter className="flex-row items-center justify-between sm:justify-between">
            <CallTimePicker calledAt={calledAt} />
            <Button type="submit" size="sm" className="flex-none!" disabled={pending}>
              {pending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </FieldGroup>
      </form>
    </DialogContent>
  );
}
