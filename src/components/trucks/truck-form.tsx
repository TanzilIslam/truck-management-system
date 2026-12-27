"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ComponentProps, type FormEvent } from "react";
import { toast } from "sonner";

import { PlaceFields } from "@/components/place-fields";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import type { trucks } from "@/db/schema";
import { DIVISIONS } from "@/lib/geo";
import { TRUCK_TYPES } from "@/lib/options";
import type { TruckField } from "@/lib/truck-schema";
import { saveTruck } from "@/server/truck-actions";

type Truck = typeof trucks.$inferSelect;
type Errors = Partial<Record<TruckField, string[]>>;

const SIZES = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 21.5, 23];
const COMPANIES = [
  "Tata Motors", "Ashok Leyland", "Isuzu Motors", "Hino Motors", "Eicher Motors",
  "Mahindra & Mahindra", "Volvo Trucks", "Foton Motor", "Dongfeng Motor", "FAW Group",
  "Mitsubishi Fuso", "MAN Truck & Bus", "Scania", "Hyundai Motor", "JAC", "JMC",
];

function TextField({
  name,
  label,
  errors,
  ...props
}: { name: TruckField; label: string; errors: Errors } & ComponentProps<typeof Input>) {
  const error = errors[name]?.[0];
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Input id={name} name={name} aria-invalid={!!error} {...props} />
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}

type Person = {
  name: string;
  phone: string;
  division: string;
  district: string;
  address: string;
};

function PersonFields({
  prefix,
  value,
  onChange,
  errors,
}: {
  prefix: "driver" | "owner";
  value: Person;
  onChange: (value: Person) => void;
  errors: Errors;
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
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
      <PlaceFields
        divisionName={`${prefix}AddressDivision`}
        districtName={`${prefix}AddressDistrict`}
        value={value}
        onChange={(place) => onChange({ ...value, ...place })}
      />
      <Field className="sm:col-span-2">
        <FieldLabel htmlFor={`${prefix}Address`}>Address</FieldLabel>
        <Textarea
          id={`${prefix}Address`}
          name={`${prefix}Address`}
          rows={2}
          maxLength={500}
          value={value.address}
          onChange={(e) => onChange({ ...value, address: e.target.value })}
        />
      </Field>
    </div>
  );
}

export function TruckForm({ truck }: { truck?: Truck }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [pending, startTransition] = useTransition();
  const [driver, setDriver] = useState<Person>({
    name: truck?.driverName ?? "",
    phone: truck?.driverPhoneNumber ?? "",
    division: truck?.driverAddressDivision ?? "",
    district: truck?.driverAddressDistrict ?? "",
    address: truck?.driverAddress ?? "",
  });
  const [owner, setOwner] = useState<Person>({
    name: truck?.ownerName ?? "",
    phone: truck?.ownerPhoneNumber ?? "",
    division: truck?.ownerAddressDivision ?? "",
    district: truck?.ownerAddressDistrict ?? "",
    address: truck?.ownerAddress ?? "",
  });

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
    <form onSubmit={onSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Driver</CardTitle>
        </CardHeader>
        <CardContent>
          <PersonFields prefix="driver" value={driver} onChange={setDriver} errors={errors} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Truck</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField name="truckNumber" label="Truck number" errors={errors} defaultValue={truck?.truckNumber ?? ""} />
              <Field>
                <FieldLabel htmlFor="truckType">Type</FieldLabel>
                <NativeSelect id="truckType" name="truckType" className="w-full" defaultValue={truck?.truckType ?? ""}>
                  <NativeSelectOption value="">Not set</NativeSelectOption>
                  {TRUCK_TYPES.map((type) => (
                    <NativeSelectOption key={type}>{type}</NativeSelectOption>
                  ))}
                </NativeSelect>
              </Field>
              <TextField name="truckSize" label="Size (feet)" type="number" step="any" min="0" list="truck-sizes" errors={errors} defaultValue={truck?.truckSize ?? ""} />
              <TextField name="truckLoadCapacity" label="Load capacity (ton)" type="number" step="any" min="0" errors={errors} defaultValue={truck?.truckLoadCapacity ?? ""} />
            </div>
            <datalist id="truck-sizes">
              {SIZES.map((size) => <option key={size} value={size} />)}
            </datalist>

            <FieldSet>
              <FieldLegend variant="label">Rotation (where this truck goes)</FieldLegend>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {DIVISIONS.map((division) => (
                  <Field key={division} orientation="horizontal">
                    <Checkbox
                      id={`rotation-${division}`}
                      name="truckRotation"
                      value={division}
                      defaultChecked={truck?.truckRotation.includes(division)}
                    />
                    <FieldLabel htmlFor={`rotation-${division}`} className="font-normal">
                      {division}
                    </FieldLabel>
                  </Field>
                ))}
              </div>
            </FieldSet>

            <div className="grid gap-5 sm:grid-cols-2">
              <TextField name="truckCompany" label="Company" list="truck-companies" errors={errors} defaultValue={truck?.truckCompany ?? ""} />
              <TextField name="truckModel" label="Model" errors={errors} defaultValue={truck?.truckModel ?? ""} />
              <TextField name="truckColor" label="Body color" errors={errors} defaultValue={truck?.truckColor ?? ""} />
              <TextField name="truckCabinetColor" label="Cabinet color" errors={errors} defaultValue={truck?.truckCabinetColor ?? ""} />
              <TextField name="specialIdentity" label="Special identity" errors={errors} defaultValue={truck?.specialIdentity ?? ""} />
              <Field>
                <FieldLabel htmlFor="rating">Rating</FieldLabel>
                <NativeSelect id="rating" name="rating" className="w-full" defaultValue={truck?.rating ?? ""}>
                  <NativeSelectOption value="">Not rated</NativeSelectOption>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <NativeSelectOption key={n} value={n}>
                      {n} {n === 1 ? "star" : "stars"}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </Field>
            </div>
            <datalist id="truck-companies">
              {COMPANIES.map((company) => <option key={company} value={company} />)}
            </datalist>

            <Field orientation="horizontal">
              <Checkbox id="isActive" name="isActive" defaultChecked={truck?.isActive ?? true} />
              <FieldLabel htmlFor="isActive">Active</FieldLabel>
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Owner</CardTitle>
          <CardAction>
            <Button type="button" variant="outline" size="sm" onClick={() => setOwner(driver)}>
              Same as driver
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <PersonFields prefix="owner" value={owner} onChange={setOwner} errors={errors} />
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button variant="outline" size="lg" asChild>
          <Link href={truck ? `/trucks/${truck.id}` : "/trucks"}>Cancel</Link>
        </Button>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Saving…" : "Save truck"}
        </Button>
      </div>
    </form>
  );
}
