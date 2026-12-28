import { TruckCallButton, TruckPhone } from "@/components/trucks/call-log";

/**
 * The driver's number on a chalan. The call is about a load that is already
 * arranged, so it never asks if the call is needed.
 */
export function ChalanDriverPhone({
  truck,
  show = "number",
}: {
  truck: {
    id: string;
    driverName: string | null;
    driverPhoneNumber: string | null;
    ownerPhoneNumber: string | null;
  };
  /** "icon" and "button" are only visible on phones. */
  show?: "number" | "icon" | "button";
}) {
  const props = {
    phone: truck.driverPhoneNumber ?? truck.ownerPhoneNumber,
    target: { truckId: truck.id, driverName: truck.driverName, warning: null },
  };
  if (show === "icon") return <TruckCallButton {...props} />;
  if (show === "button") {
    return <TruckCallButton {...props} label="Call driver" className="flex-1" />;
  }
  return <TruckPhone {...props} />;
}
