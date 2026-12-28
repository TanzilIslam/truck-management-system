"use client";

import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";

import { PlaceFields } from "@/components/place-fields";
import { QuickPick } from "@/components/quick-pick";
import { ArrivalPicker } from "@/components/trucks/arrival-picker";
import { CallTimePicker } from "@/components/trucks/call-time-picker";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldTitle } from "@/components/ui/field";
import { HOME, LOCATION_LABELS } from "@/lib/call-status";
import { logCall } from "@/server/truck-actions";

const NO_PLACE = { division: "", district: "" };

/** The content of a dialog. */
export function LogCallForm({
  truckId,
  driverName,
  calledAt,
  onDone,
  onCloseAutoFocus,
}: {
  truckId: string;
  driverName: string | null;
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
    <DialogContent aria-describedby={undefined} onCloseAutoFocus={onCloseAutoFocus}>
      <DialogHeader>
        <DialogTitle className="pr-10 break-words">{driverName ?? "Driver"}</DialogTitle>
      </DialogHeader>
      <form onSubmit={onSubmit}>
        <FieldGroup>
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
              <FieldTitle>Coming to Bhola</FieldTitle>
              <ArrivalPicker value={arrivesOn} onChange={setArrivesOn} />
            </Field>
          )}
          <QuickPick
            name="note"
            label="Note"
            options={["Not answered", "Free tomorrow"]}
            other={{ maxLength: 500 }}
          />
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
