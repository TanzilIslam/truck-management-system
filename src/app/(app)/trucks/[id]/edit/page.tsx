import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TruckForm } from "@/components/trucks/truck-form";
import { getTruck } from "@/server/trucks";

export const metadata: Metadata = { title: "Edit truck" };

export default async function EditTruckPage({ params }: PageProps<"/trucks/[id]/edit">) {
  const truck = await getTruck((await params).id);
  if (!truck) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-lg md:text-xl font-semibold">Edit truck</h1>
      <TruckForm truck={truck} />
    </div>
  );
}
