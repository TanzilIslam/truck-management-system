import type { Metadata } from "next";

import { TruckForm } from "@/components/trucks/truck-form";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Add truck" };

export default async function NewTruckPage() {
  await requireAdmin();
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Phones have no room for it. */}
      <h1 className="text-xl font-semibold max-md:sr-only">Add truck</h1>
      <TruckForm />
    </div>
  );
}
