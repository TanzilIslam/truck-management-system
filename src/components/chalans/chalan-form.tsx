"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";

import { ChalanDriverPhone } from "@/components/chalans/chalan-driver-phone";
import { FormFooter } from "@/components/form-footer";
import { QuickPick } from "@/components/quick-pick";
import { SearchSelect } from "@/components/search-select";
import { TextField } from "@/components/text-field";
import { formatSpecs, truckTitle } from "@/components/trucks/truck-summary";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldError, FieldGroup } from "@/components/ui/field";
import type { chalans } from "@/db/schema";
import { formatDay } from "@/lib/dates";
import type { FieldErrors } from "@/lib/form-schema";
import { DIVISIONS } from "@/lib/geo";
import { saveChalan } from "@/server/chalan-actions";
import type { ChalanRow } from "@/server/chalans";

const ROW = "grid grid-cols-2 gap-x-4 max-md:gap-x-3";

type Option = { value: string | number; label: string };

export function ChalanForm({
  chalan,
  truck,
  clientId,
  bookedDates,
  defaultDate,
  clients,
  products,
}: {
  chalan?: typeof chalans.$inferSelect;
  truck: ChalanRow["truck"];
  /** The client of a new chalan, when it was added from the client's page. */
  clientId?: Option["value"];
  /** Days the truck is already on another chalan. */
  bookedDates: string[];
  defaultDate: string;
  clients: Option[];
  products: Option[];
}) {
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, startTransition] = useTransition();
  const [date, setDate] = useState(defaultDate);

  const truckChanged = chalan && truck && chalan.truckId !== truck.id;
  const pickTruckUrl = chalan
    ? `/trucks?sort=call&chalan=${chalan.id}`
    : `/trucks?sort=call${clientId ? `&client=${clientId}` : ""}`;
  const listUrl = clientId ? `/clients/${clientId}` : "/chalans";

  function save(form: HTMLFormElement, isDraft: boolean) {
    const formData = new FormData(form);
    if (isDraft) formData.set("isDraft", "1");
    setErrors({});
    startTransition(async () => {
      try {
        const result = await saveChalan(chalan?.id ?? null, formData);
        if (!result.ok) {
          setErrors(result.errors);
          const [firstError] = Object.values(result.errors).flat();
          toast.error(firstError ?? "Please check the form");
          return;
        }
        toast.success(isDraft ? "Draft saved" : "Chalan saved");
        router.push(`/chalans/${result.id}`);
      } catch {
        toast.error("Could not save the chalan. Please try again.");
      }
    });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save(event.currentTarget, false);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6 max-md:space-y-3">
      <Card>
        <CardHeader>
          <CardTitle>{truck ? truckTitle(truck) : "No truck selected"}</CardTitle>
          <CardAction>
            <Button type="button" variant="outline" size="sm" asChild>
              <Link href={pickTruckUrl}>{truck ? "Change truck" : "Choose a truck"}</Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <input type="hidden" name="truckId" value={truck?.id ?? ""} />
          {truck ? (
            <>
              <p className="text-muted-foreground">
                {[truck.truckNumber, formatSpecs(truck)].filter(Boolean).join(" · ")}
              </p>
              <ChalanDriverPhone truck={truck} />
              {truckChanged && <p>New truck selected. Save the chalan to keep it.</p>}
              {date && bookedDates.includes(date) && (
                <p role="alert" className="rounded-lg bg-amber-100 px-3 py-2 text-amber-800">
                  This truck is already on another chalan for {formatDay(date)}.
                </p>
              )}
            </>
          ) : (
            <p className="text-muted-foreground">
              Choose one on the Trucks page first, or save this as a draft.
            </p>
          )}
          {errors.truckId && <FieldError>{errors.truckId[0]}</FieldError>}
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <FieldGroup>
            <div className={ROW}>
              <SearchSelect name="clientId" label="Client" options={clients} defaultValue={chalan?.clientId ?? clientId} error={errors.clientId?.[0]} />
              <TextField name="date" label="Delivery date" type="date" errors={errors} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <QuickPick
              name="destination"
              label="Destination"
              showLabel
              swipe
              options={DIVISIONS}
              defaultValue={chalan?.destination}
              error={errors.destination?.[0]}
            />
            <div className={ROW}>
              <TextField name="destinationDetails" label="Destination details" errors={errors} defaultValue={chalan?.destinationDetails ?? ""} />
              <SearchSelect name="productId" label="Product" options={products} defaultValue={chalan?.productId} error={errors.productId?.[0]} />
            </div>
            <div className={ROW}>
              <TextField name="quantity" label="Quantity (ton)" type="number" step="any" min="0" errors={errors} defaultValue={chalan?.quantity ?? ""} />
              <TextField name="numberOfBags" label="Bags" type="number" step="any" min="0" errors={errors} defaultValue={chalan?.numberOfBags ?? ""} />
            </div>
            <div className={ROW}>
              <TextField name="receiverName" label="Receiver name" errors={errors} defaultValue={chalan?.receiverName ?? ""} />
              <TextField name="receiverPhoneNumber" label="Receiver phone" type="tel" errors={errors} defaultValue={chalan?.receiverPhoneNumber ?? ""} />
            </div>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="grid grid-cols-2 gap-x-4 gap-y-5 max-md:gap-3 md:grid-cols-4">
          <TextField name="chargeAmount" label="Charge (taka)" type="number" min="0" errors={errors} defaultValue={chalan?.chargeAmount ?? ""} />
          <TextField name="advancedAmount" label="Advance" type="number" min="0" errors={errors} defaultValue={chalan?.advancedAmount ?? ""} />
          <TextField name="commissionAmount" label="Commission" type="number" min="0" errors={errors} defaultValue={chalan?.commissionAmount ?? ""} />
          <TextField name="dueAmount" label="Due" type="number" min="0" errors={errors} defaultValue={chalan?.dueAmount ?? ""} />
        </CardContent>
      </Card>

      <FormFooter
        saveLabel="Save chalan"
        cancelHref={chalan ? `/chalans/${chalan.id}` : listUrl}
        pending={pending}
      >
        {/* Not a submit button, so that pressing Enter saves the chalan. */}
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={pending}
          onClick={(e) => {
            const { form } = e.currentTarget;
            if (form?.reportValidity()) save(form, true);
          }}
        >
          Save as draft
        </Button>
      </FormFooter>
    </form>
  );
}
