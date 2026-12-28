import { TruckCallButton, TruckPhone } from "@/components/trucks/call-log";

/**
 * The driver's number on a chalan. The call is about a load that is already
 * arranged, so it never asks if the call is needed.
 */
export function ChalanDriverPhone({
  truck,
  iconOnly,
}: {
  truck: {
    id: string;
    driverName: string | null;
    driverPhoneNumber: string | null;
    ownerPhoneNumber: string | null;
  };
  /** A call button without the number, for lists on phones. */
  iconOnly?: boolean;
}) {
  const Phone = iconOnly ? TruckCallButton : TruckPhone;
  return (
    <Phone
      phone={truck.driverPhoneNumber ?? truck.ownerPhoneNumber}
      target={{ truckId: truck.id, driverName: truck.driverName, warning: null }}
    />
  );
}
