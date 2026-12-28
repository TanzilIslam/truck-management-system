"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";

import { Disclosure } from "@/components/disclosure";
import { FormFooter } from "@/components/form-footer";
import { PlacePicker } from "@/components/place-picker";
import { QuickPick } from "@/components/quick-pick";
import { TextField } from "@/components/text-field";
import { RatingPicker } from "@/components/trucks/rating-picker";
import { RotationPicker } from "@/components/trucks/rotation-picker";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import type { trucks } from "@/db/schema";
import type { FieldErrors } from "@/lib/form-schema";
import { TRUCK_TYPES } from "@/lib/options";
import { saveTruck } from "@/server/truck-actions";

type Truck = typeof trucks.$inferSelect;

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => String(from + i));
const SIZES = range(9, 24);
const TONS = range(7, 24);
const COMPANIES = [
  "Tata Motors", "Ashok Leyland", "Isuzu Motors", "Hino Motors", "Eicher Motors",
  "Mahindra & Mahindra", "Volvo Trucks", "Foton Motor", "Dongfeng Motor", "FAW Group",
  "Mitsubishi Fuso", "MAN Truck & Bus", "Scania", "Hyundai Motor", "JAC", "JMC",
];

type Person = {
  name: string;
  phone: string;
  division: string;
  district: string;
  address: string;
};

const NOBODY: Person = { name: "", phone: "", division: "", district: "", address: "" };

/** Shown only after a tap, because they are rarely known. */
const MORE_DETAILS = [
  "truckCompany",
  "truckModel",
  "truckColor",
  "truckCabinetColor",
  "specialIdentity",
] as const;

function PersonFields({
  prefix,
  value,
  onChange,
  errors,
}: {
  prefix: "driver" | "owner";
  value: Person;
  onChange: (value: Person) => void;
  errors: FieldErrors;
}) {
  return (
    <div className="space-y-5 max-md:space-y-3">
      <div className="grid grid-cols-2 gap-x-4 max-md:gap-x-3">
        <TextField
          name={`${prefix}Name`}
          label="Name"
          errors={errors}
          value={value.name}
          onChange={(e) => onChange({ ...value, name: e.target.value })}
        />
        <TextField
          name={`${prefix}PhoneNumber`}
          label="Phone"
          type="tel"
          errors={errors}
          value={value.phone}
          onChange={(e) => onChange({ ...value, phone: e.target.value })}
        />
      </div>
      <PlacePicker
        divisionName={`${prefix}AddressDivision`}
        districtName={`${prefix}AddressDistrict`}
        value={value}
        onChange={(place) => onChange({ ...value, ...place })}
      />
      <Disclosure label="Address" preview={value.address}>
        <Textarea
          name={`${prefix}Address`}
          aria-label="Address"
          rows={2}
          maxLength={500}
          value={value.address}
          onChange={(e) => onChange({ ...value, address: e.target.value })}
        />
      </Disclosure>
    </div>
  );
}

export function TruckForm({ truck }: { truck?: Truck }) {
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, startTransition] = useTransition();
  const [driver, setDriver] = useState<Person>({
    name: truck?.driverName ?? "",
    phone: truck?.driverPhoneNumber ?? "",
    division: truck?.driverAddressDivision ?? "",
    district: truck?.driverAddressDistrict ?? "",
    address: truck?.driverAddress ?? "",
  });
  const savedOwner: Person = {
    name: truck?.ownerName ?? "",
    phone: truck?.ownerPhoneNumber ?? "",
    division: truck?.ownerAddressDivision ?? "",
    district: truck?.ownerAddressDistrict ?? "",
    address: truck?.ownerAddress ?? "",
  };
  const [ownerIsDriver, setOwnerIsDriver] = useState(
    // An owner that was never filled in stays empty when editing.
    !truck || JSON.stringify(savedOwner) === JSON.stringify(driver),
  );
  const [owner, setOwner] = useState<Person>(ownerIsDriver ? NOBODY : savedOwner);
  const showMore = MORE_DETAILS.some((name) => truck?.[name] || errors[name]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setErrors({});
    startTransition(async () => {
      try {
        const result = await saveTruck(truck?.id ?? null, formData);
        if (!result.ok) {
          setErrors(result.errors);
          const [firstError] = Object.values(result.errors).flat();
          toast.error(firstError ?? "Please check the form");
          return;
        }
        toast.success("Truck saved");
        router.push(`/trucks/${result.id}`);
      } catch {
        toast.error("Could not save the truck. Please try again.");
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6 max-md:space-y-3">
      <Card>
        <CardHeader>
          <CardTitle>Driver</CardTitle>
        </CardHeader>
        <CardContent>
          <PersonFields prefix="driver" value={driver} onChange={setDriver} errors={errors} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="items-center">
          <CardTitle>Owner</CardTitle>
          <CardAction className="row-span-1 flex items-center gap-2 self-center">
            <Checkbox
              id="ownerIsDriver"
              checked={ownerIsDriver}
              onCheckedChange={(checked) => setOwnerIsDriver(checked === true)}
            />
            <FieldLabel htmlFor="ownerIsDriver" className="pointer-coarse:py-2">
              Same as driver
            </FieldLabel>
          </CardAction>
        </CardHeader>
        {ownerIsDriver ? (
          <>
            <input type="hidden" name="ownerName" value={driver.name} />
            <input type="hidden" name="ownerPhoneNumber" value={driver.phone} />
            <input type="hidden" name="ownerAddressDivision" value={driver.division} />
            <input type="hidden" name="ownerAddressDistrict" value={driver.district} />
            <input type="hidden" name="ownerAddress" value={driver.address} />
          </>
        ) : (
          <CardContent>
            <PersonFields prefix="owner" value={owner} onChange={setOwner} errors={errors} />
          </CardContent>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Truck</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <TextField name="truckNumber" label="Truck number" errors={errors} defaultValue={truck?.truckNumber ?? ""} />
            <QuickPick
              name="truckSize"
              label="Size (feet)"
              swipe
              options={SIZES}
              defaultValue={String(truck?.truckSize ?? "")}
              other={{ type: "number", step: "any", min: "0" }}
              error={errors.truckSize?.[0]}
            />
            <QuickPick
              name="truckLoadCapacity"
              label="Load capacity (ton)"
              swipe
              options={TONS}
              defaultValue={String(truck?.truckLoadCapacity ?? "")}
              other={{ type: "number", step: "any", min: "0" }}
              error={errors.truckLoadCapacity?.[0]}
            />
            <RotationPicker defaultValue={truck?.truckRotation} />
            <div className="grid grid-cols-2 gap-x-4 max-md:gap-x-3">
              <QuickPick
                name="truckType"
                label="Type"
                options={TRUCK_TYPES}
                defaultValue={truck?.truckType ?? ""}
              />
              <RatingPicker defaultValue={truck?.rating ?? null} />
            </div>

            <Disclosure label="More details" open={showMore}>
              <div className="grid grid-cols-2 gap-x-4 gap-y-5 max-md:gap-3">
                <TextField name="truckCompany" label="Company" list="truck-companies" errors={errors} defaultValue={truck?.truckCompany ?? ""} />
                <TextField name="truckModel" label="Model" errors={errors} defaultValue={truck?.truckModel ?? ""} />
                <TextField name="truckColor" label="Body color" errors={errors} defaultValue={truck?.truckColor ?? ""} />
                <TextField name="truckCabinetColor" label="Cabinet color" errors={errors} defaultValue={truck?.truckCabinetColor ?? ""} />
                <TextField className="col-span-2" name="specialIdentity" label="Special identity" errors={errors} defaultValue={truck?.specialIdentity ?? ""} />
              </div>
            </Disclosure>
            <datalist id="truck-companies">
              {COMPANIES.map((company) => <option key={company} value={company} />)}
            </datalist>

            {truck ? (
              <Field orientation="horizontal">
                <Checkbox id="isActive" name="isActive" defaultChecked={truck.isActive} />
                <FieldLabel htmlFor="isActive" className="flex-1 pointer-coarse:py-2">Active</FieldLabel>
              </Field>
            ) : (
              <input type="hidden" name="isActive" value="on" />
            )}
          </FieldGroup>
        </CardContent>
      </Card>

      <FormFooter>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Saving…" : "Save truck"}
        </Button>
        <Button variant="outline" size="lg" asChild>
          <Link href={truck ? `/trucks/${truck.id}` : "/trucks"}>Cancel</Link>
        </Button>
      </FormFooter>
    </form>
  );
}
