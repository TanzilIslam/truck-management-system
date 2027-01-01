"use client";

import { NotebookPenIcon } from "lucide-react";
import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";

import { PlacePicker } from "@/components/place-picker";
import { QuickPick } from "@/components/quick-pick";
import { SaveButton } from "@/components/save-button";
import { SegmentedTabs } from "@/components/segmented-tabs";
import { ArrivalPicker } from "@/components/trucks/arrival-picker";
import { CallTimePicker } from "@/components/trucks/call-time-picker";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { HOME, LOCATION_LABELS } from "@/lib/call-status";
import { logCall } from "@/server/truck-actions";

/** Where the truck is. Each one shows only what is needed for it. */
const PLACES = [
  ["wait", "Outside"],
  ["coming", "Coming"],
  ["in", "In Bhola"],
] as const;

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
  const [tab, setTab] = useState<(typeof PLACES)[number][0]>("wait");
  const [place, setPlace] = useState({ division: "", district: "" });
  const [arrivesOn, setArrivesOn] = useState("");
  const [hasNote, setHasNote] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (tab === "coming" && !arrivesOn) {
      setError("Choose the day it is coming");
      return;
    }
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        const result = await logCall(truckId, formData);
        if (result.error) {
          setError(result.error);
          return;
        }
        toast.success(`Call saved. The truck is now under "${LOCATION_LABELS[tab]}".`);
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
          <SegmentedTabs
            label="Where is the truck"
            className="*:flex-1"
            value={tab}
            options={PLACES}
            onChange={(next) => {
              setTab(next);
              setError(null);
            }}
          />
          {tab === "coming" && (
            <ArrivalPicker
              value={arrivesOn}
              onChange={(day) => {
                setArrivesOn(day);
                setError(null);
              }}
            />
          )}
          {tab === "in" ? (
            <>
              <input type="hidden" name="division" value={HOME.division} />
              <input type="hidden" name="district" value={HOME.district} />
            </>
          ) : (
            <PlacePicker
              awayOnly
              divisionName="division"
              districtName="district"
              value={place}
              onChange={setPlace}
            />
          )}
          {hasNote && (
            <QuickPick
              name="note"
              label="Note"
              options={["Not answered", "Free tomorrow"]}
              other={{ maxLength: 500 }}
            />
          )}
          {error && <FieldError>{error}</FieldError>}
          <DialogFooter className="flex-row items-center justify-between sm:justify-between">
            <div className="flex gap-2">
              <CallTimePicker calledAt={calledAt} />
              {!hasNote && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Add a note"
                  title="Add a note"
                  onClick={() => setHasNote(true)}
                >
                  <NotebookPenIcon />
                </Button>
              )}
            </div>
            <SaveButton label="Save" pending={pending} />
          </DialogFooter>
        </FieldGroup>
      </form>
    </DialogContent>
  );
}
