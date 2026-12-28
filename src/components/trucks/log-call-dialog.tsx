"use client";

import { PhoneCallIcon, PhoneIcon } from "lucide-react";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";

import { CallButton } from "@/components/phone-link";
import { PlaceFields } from "@/components/place-fields";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
import { HOME } from "@/lib/call-status";
import { dayFromNow, toDateTimeInput } from "@/lib/dates";
import { DIVISIONS } from "@/lib/geo";
import { writeCookie } from "@/lib/truck-search";
import { logCall } from "@/server/truck-actions";

const NO_PLACE = { division: "", district: "" };

/** Most drivers are in Bhola or name a division, so these take one tap. */
const QUICK_PLACES = [
  { label: HOME.district, ...HOME },
  ...DIVISIONS.map((division) => ({ label: division, division, district: "" })),
];

const QUICK_ARRIVALS = ["Today", "Tomorrow", "2 days", "3 days"];

/**
 * The call and log buttons. Calling also opens the log, so it is ready when
 * coming back from the phone app.
 */
export function LogCallDialog({
  truckId,
  driverName,
  phone,
  fits,
  warning,
  callFirst,
}: {
  truckId: string;
  driverName: string | null;
  phone: string | null;
  /** The saved searches that this truck fits. */
  fits: string[];
  /** Asks before calling, when a call would only disturb the driver. */
  warning: string | null;
  /** Makes calling the main button. */
  callFirst: boolean;
}) {
  const [calledAt, setCalledAt] = useState<number | null>(null);
  const logButton = useRef<HTMLButtonElement>(null);

  function onCall() {
    const now = Date.now();
    setCalledAt(now);
    // Android can close the browser during the call. UnfinishedCall reads this.
    writeCookie("openCall", JSON.stringify({ truckId, driverName, fits, calledAt: now }));
  }

  function close() {
    setCalledAt(null);
    writeCookie("openCall", "");
  }

  return (
    <Dialog
      open={calledAt !== null}
      onOpenChange={(open) => (open ? setCalledAt(Date.now()) : close())}
    >
      {warning && phone ? (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" className="md:hidden">
              <PhoneIcon />
              Call
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Call {driverName ?? "this driver"} again?</AlertDialogTitle>
              <AlertDialogDescription>{warning}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel variant="default">Don&apos;t call</AlertDialogCancel>
              <AlertDialogAction asChild>
                <CallButton phone={phone} variant="outline" onClick={onCall} />
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : (
        <CallButton
          phone={phone}
          variant={callFirst ? "default" : "outline"}
          onClick={onCall}
        />
      )}
      <DialogTrigger asChild>
        <Button ref={logButton} variant="outline">
          <PhoneCallIcon />
          Log call
        </Button>
      </DialogTrigger>
      {calledAt !== null && (
        <LogCallForm
          truckId={truckId}
          driverName={driverName}
          fits={fits}
          calledAt={calledAt}
          onDone={close}
          onCloseAutoFocus={(event) => {
            // The truck can move in the list, and the page must not follow it.
            event.preventDefault();
            logButton.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </Dialog>
  );
}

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
  onCloseAutoFocus?: (event: Event) => void;
}) {
  const [place, setPlace] = useState(NO_PLACE);
  const [arrivesOn, setArrivesOn] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const isHome = place.district === HOME.district;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const isHidden = !isHome && arrivesOn === "";
    startTransition(async () => {
      try {
        const result = await logCall(truckId, formData);
        if (result.error) {
          setError(result.error);
          return;
        }
        toast.success(
          isHidden ? "Call saved. The truck is hidden from the list for now." : "Call saved",
        );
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
