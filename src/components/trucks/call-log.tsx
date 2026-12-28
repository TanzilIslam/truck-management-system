"use client";

import { MapPinIcon } from "lucide-react";
import {
  createContext,
  use,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";

import { CallButton, PhoneLink } from "@/components/phone-link";
import { LogCallForm } from "@/components/trucks/log-call-form";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { CallTarget } from "@/lib/call-target";
import { telUrl } from "@/lib/phone";
import { writeCookie } from "@/lib/truck-search";
import type { OpenCall } from "@/server/truck-search";

type CallLog = {
  /** For links that open the phone app. */
  onCall: (event: MouseEvent<HTMLElement>, target: CallTarget, phone: string) => void;
  onLog: (event: MouseEvent<HTMLElement>, target: CallTarget) => void;
};

const CallLogContext = createContext<CallLog | null>(null);

function useCallLog() {
  const callLog = use(CallLogContext);
  if (!callLog) throw new Error("CallLogProvider is missing");
  return callLog;
}

/**
 * The popup to log a call. Every way to call a truck opens it before the phone
 * app, so it is ready, with the time filled in, when the call is over.
 */
export function CallLogProvider({
  initialCall,
  children,
}: {
  /** A call that was not logged before the browser closed. */
  initialCall: OpenCall | null;
  children: ReactNode;
}) {
  const [call, setCall] = useState(initialCall);
  const [question, setQuestion] = useState<{ target: CallTarget; phone: string } | null>(null);
  const opener = useRef<HTMLElement>(null);

  function startCall({ truckId, driverName }: CallTarget) {
    const next = { truckId, driverName, calledAt: Date.now() };
    setCall(next);
    // Android can close the browser during the call. It is asked again then.
    writeCookie("openCall", JSON.stringify(next));
  }

  function closeLog() {
    setCall(null);
    writeCookie("openCall", "");
  }

  const [callLog] = useState<CallLog>(() => ({
    onCall(event, target, phone) {
      opener.current = event.currentTarget;
      if (target.warning) {
        event.preventDefault();
        setQuestion({ target, phone });
      } else {
        startCall(target);
      }
    },
    onLog(event, { truckId, driverName }) {
      opener.current = event.currentTarget;
      setCall({ truckId, driverName, calledAt: Date.now() });
    },
  }));

  function restoreFocus(event: Event) {
    // The truck can move in the list, and the page must not follow it.
    event.preventDefault();
    opener.current?.focus({ preventScroll: true });
  }

  return (
    <CallLogContext value={callLog}>
      {children}

      <AlertDialog open={question !== null} onOpenChange={() => setQuestion(null)}>
        {question && (
          <AlertDialogContent onCloseAutoFocus={restoreFocus}>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Call {question.target.driverName ?? "this driver"} again?
              </AlertDialogTitle>
              <AlertDialogDescription>{question.target.warning}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel variant="default">Don&apos;t call</AlertDialogCancel>
              <AlertDialogAction variant="outline" asChild>
                <a href={telUrl(question.phone)} onClick={() => startCall(question.target)}>
                  Call
                </a>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        )}
      </AlertDialog>

      <Dialog open={call !== null} onOpenChange={closeLog}>
        {call && <LogCallForm {...call} onDone={closeLog} onCloseAutoFocus={restoreFocus} />}
      </Dialog>
    </CallLogContext>
  );
}

/** The phone numbers of a truck's driver or owner. */
export function TruckPhone({ phone, target }: { phone: string | null; target: CallTarget }) {
  const { onCall } = useCallLog();
  return <PhoneLink phone={phone} onClick={(event, number) => onCall(event, target, number)} />;
}

/** Only the call button. It has an icon when there is no label. Phones only. */
export function TruckCallButton({
  phone,
  target,
  label,
  className,
}: {
  phone: string | null;
  target: CallTarget;
  label?: string;
  className?: string;
}) {
  const { onCall } = useCallLog();
  return (
    <CallButton
      phone={phone}
      variant={label ? "default" : "ghost"}
      iconOnly={!label}
      label={label}
      className={className}
      onClick={(event, number) => onCall(event, target, number)}
    />
  );
}

/** The call and log buttons of a truck. */
export function CallButtons({
  phone,
  target,
  callFirst,
  iconOnly,
}: {
  phone: string | null;
  target: CallTarget;
  /** Makes calling the main button. */
  callFirst: boolean;
  iconOnly?: boolean;
}) {
  const { onCall, onLog } = useCallLog();
  return (
    <>
      <CallButton
        phone={phone}
        variant={iconOnly ? "ghost" : callFirst ? "default" : "outline"}
        iconOnly={iconOnly}
        className={iconOnly && target.warning ? "text-muted-foreground" : undefined}
        onClick={(event, number) => onCall(event, target, number)}
      />
      <Button
        variant={iconOnly ? "ghost" : "outline"}
        size={iconOnly ? "icon" : "default"}
        title={iconOnly ? "Log call" : undefined}
        onClick={(event) => onLog(event, target)}
      >
        <MapPinIcon />
        <span className={iconOnly ? "sr-only" : undefined}>Log call</span>
      </Button>
    </>
  );
}
