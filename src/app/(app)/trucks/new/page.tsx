import type { Metadata } from "next";

import { TruckForm } from "@/components/trucks/truck-form";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Add truck" };

export default async function NewTruckPage() {
  await requireAdmin();
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-lg md:text-xl font-semibold">Add truck</h1>
        <p className="text-sm text-muted-foreground">You can add photos after saving.</p>
      </div>
      <TruckForm />
    </div>
  );
}
