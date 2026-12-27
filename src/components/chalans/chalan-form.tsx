"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";

import { FormFooter } from "@/components/form-footer";
import { PhoneLink } from "@/components/phone-link";
import { TextField } from "@/components/text-field";
import { formatSpecs, truckTitle } from "@/components/trucks/truck-summary";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import type { chalans } from "@/db/schema";
import { formatDay } from "@/lib/dates";
import type { FieldErrors } from "@/lib/form-schema";
import { DIVISIONS } from "@/lib/geo";
import { saveChalan } from "@/server/chalan-actions";
import type { ChalanRow } from "@/server/chalans";

type Option = { value: string | number; label: string };

function SelectField({
  name,
  label,
  emptyLabel,
  options,
  defaultValue,
  errors,
}: {
  name: string;
  label: string;
  emptyLabel: string;
  options: Option[];
  defaultValue?: string | number | null;
  errors: FieldErrors;
}) {
  const error = errors[name]?.[0];
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <NativeSelect
        id={name}
        name={name}
        className="w-full"
        defaultValue={defaultValue ?? ""}
        aria-invalid={!!error}
      >
        <NativeSelectOption value="">{emptyLabel}</NativeSelectOption>
        {options.map(({ value, label: text }) => (
          <NativeSelectOption key={value} value={value}>
            {text}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}

export function ChalanForm({
  chalan,
  truck,
  bookedDates,
  defaultDate,
  clients,
  products,
}: {
  chalan?: typeof chalans.$inferSelect;
  truck: ChalanRow["truck"];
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
  const pickTruckUrl = chalan ? `/trucks?sort=call&chalan=${chalan.id}` : "/trucks?sort=call";

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const formData = new FormData(event.currentTarget, submitter);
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
        toast.success(formData.has("isDraft") ? "Draft saved" : "Chalan saved");
        router.push(`/chalans/${result.id}`);
      } catch {
        toast.error("Could not save the chalan. Please try again.");
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6 max-md:space-y-3">
      <Card>
        <CardHeader>
          <CardTitle>Truck</CardTitle>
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
              <p className="text-base font-medium">{truckTitle(truck)}</p>
              <p className="text-muted-foreground">
                {[truck.truckNumber, formatSpecs(truck)].filter(Boolean).join(" · ")}
              </p>
              <PhoneLink phone={truck.driverPhoneNumber ?? truck.ownerPhoneNumber} />
              {truckChanged && <p>New truck selected. Save the chalan to keep it.</p>}
              {date && bookedDates.includes(date) && (
                <p role="alert" className="rounded-lg bg-amber-100 px-3 py-2 text-amber-800">
                  This truck is already on another chalan for {formatDay(date)}.
                </p>
              )}
            </>
          ) : (
            <p className="text-muted-foreground">
              No truck selected. Choose one on the Trucks page first, or save this as a
              draft.
            </p>
          )}
          {errors.truckId && <FieldError>{errors.truckId[0]}</FieldError>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Order</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 max-md:gap-3 sm:grid-cols-2">
          <SelectField name="clientId" label="Client" emptyLabel="Not set" options={clients} defaultValue={chalan?.clientId} errors={errors} />
          <TextField name="date" label="Delivery date" type="date" errors={errors} value={date} onChange={(e) => setDate(e.target.value)} />
          <SelectField name="destination" label="Destination" emptyLabel="Choose a division" options={DIVISIONS.map((d) => ({ value: d, label: d }))} defaultValue={chalan?.destination} errors={errors} />
          <TextField name="destinationDetails" label="Destination details" errors={errors} defaultValue={chalan?.destinationDetails ?? ""} />
          <TextField name="receiverName" label="Receiver name" errors={errors} defaultValue={chalan?.receiverName ?? ""} />
          <TextField name="receiverPhoneNumber" label="Receiver phone" type="tel" errors={errors} defaultValue={chalan?.receiverPhoneNumber ?? ""} />
          <SelectField name="productId" label="Product" emptyLabel="Not set" options={products} defaultValue={chalan?.productId} errors={errors} />
          <div className="grid grid-cols-2 gap-4">
            <TextField name="quantity" label="Quantity (ton)" type="number" step="any" min="0" errors={errors} defaultValue={chalan?.quantity ?? ""} />
            <TextField name="numberOfBags" label="Bags" type="number" step="any" min="0" errors={errors} defaultValue={chalan?.numberOfBags ?? ""} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Price (taka)</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-5 max-md:gap-3 sm:grid-cols-4">
          <TextField name="chargeAmount" label="Charge" type="number" min="0" errors={errors} defaultValue={chalan?.chargeAmount ?? ""} />
          <TextField name="advancedAmount" label="Advance" type="number" min="0" errors={errors} defaultValue={chalan?.advancedAmount ?? ""} />
          <TextField name="commissionAmount" label="Commission" type="number" min="0" errors={errors} defaultValue={chalan?.commissionAmount ?? ""} />
          <TextField name="dueAmount" label="Due" type="number" min="0" errors={errors} defaultValue={chalan?.dueAmount ?? ""} />
        </CardContent>
      </Card>

      {/* "Save" comes first so that pressing Enter uses it, not "Save as draft". */}
      <FormFooter>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Saving…" : "Save chalan"}
        </Button>
        <Button type="submit" name="isDraft" value="1" variant="outline" size="lg" disabled={pending}>
          Save as draft
        </Button>
        <Button variant="ghost" size="lg" asChild>
          <Link href={chalan ? `/chalans/${chalan.id}` : "/chalans"}>Cancel</Link>
        </Button>
      </FormFooter>
    </form>
  );
}
