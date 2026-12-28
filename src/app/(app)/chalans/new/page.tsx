import type { Metadata } from "next";

import { ChalanForm } from "@/components/chalans/chalan-form";
import { today } from "@/lib/dates";
import { getChalanFormOptions } from "@/server/chalan-form-options";
import { getBookedDates } from "@/server/chalans";
import { getTruck } from "@/server/trucks";

export const metadata: Metadata = { title: "Add chalan" };

export default async function NewChalanPage({ searchParams }: PageProps<"/chalans/new">) {
  const { truck: truckId, client: clientId } = await searchParams;
  const [truck, options] = await Promise.all([
    typeof truckId === "string" ? getTruck(truckId) : null,
    getChalanFormOptions(),
  ]);
  const bookedDates = truck ? await getBookedDates(truck.id) : [];

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Phones have no room for it. */}
      <h1 className="text-xl font-semibold max-md:sr-only">Add chalan</h1>
      <ChalanForm
        key={truck?.id}
        truck={truck}
        // Only a client that exists.
        clientId={options.clients.find((c) => String(c.value) === clientId)?.value}
        bookedDates={bookedDates}
        defaultDate={today()}
        {...options}
      />
    </div>
  );
}
