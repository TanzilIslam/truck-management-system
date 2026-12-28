import { TruckPhone } from "@/components/trucks/call-log";

/**
 * The driver's number on a chalan. The call is about a load that is already
 * arranged, so it never asks if the call is needed or suggests other orders.
 */
export function ChalanDriverPhone({
  truck,
}: {
  truck: {
    id: string;
    driverName: string | null;
    driverPhoneNumber: string | null;
    ownerPhoneNumber: string | null;
  };
}) {
  return (
    <TruckPhone
      phone={truck.driverPhoneNumber ?? truck.ownerPhoneNumber}
      target={{ truckId: truck.id, driverName: truck.driverName, fits: [], warning: null }}
    />
  );
}
