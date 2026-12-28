import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ChalanForm } from "@/components/chalans/chalan-form";
import { getChalanFormOptions } from "@/server/chalan-form-options";
import { getBookedDates, getChalan } from "@/server/chalans";
import { getTruck } from "@/server/trucks";

export const metadata: Metadata = { title: "Edit chalan" };

export default async function EditChalanPage({
  params,
  searchParams,
}: PageProps<"/chalans/[id]/edit">) {
  const row = await getChalan((await params).id);
  if (!row) notFound();

  // Set when coming back from the Trucks page with a newly chosen truck.
  const { truck: truckId } = await searchParams;
  const [newTruck, options] = await Promise.all([
    typeof truckId === "string" ? getTruck(truckId) : null,
    getChalanFormOptions(),
  ]);
  const truck = newTruck ?? row.truck;
  const bookedDates = truck ? await getBookedDates(truck.id, row.chalan.id) : [];

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Phones have no room for it. */}
      <h1 className="text-xl font-semibold max-md:sr-only">Edit chalan #{row.chalan.id}</h1>
      <ChalanForm
        chalan={row.chalan}
        truck={truck}
        bookedDates={bookedDates}
        defaultDate={row.chalan.date ?? ""}
        {...options}
      />
    </div>
  );
}
