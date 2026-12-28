"use client";

import { useState } from "react";

import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const COMPANIES = [
  "Tata Motors", "Ashok Leyland", "Isuzu Motors", "Hino Motors", "Eicher Motors",
  "Mahindra & Mahindra", "Volvo Trucks", "Foton Motor", "Dongfeng Motor", "FAW Group",
  "Mitsubishi Fuso", "MAN Truck & Bus", "Scania", "Hyundai Motor", "JAC", "JMC",
];

/** The menu can't have an item with an empty value. */
const NOT_SET = "not-set";

export function CompanySelect({ defaultValue }: { defaultValue: string }) {
  const [company, setCompany] = useState(defaultValue);
  // Keeps a saved company that is not on the list.
  const companies =
    defaultValue && !COMPANIES.includes(defaultValue) ? [defaultValue, ...COMPANIES] : COMPANIES;

  return (
    <Field>
      <FieldLabel htmlFor="truckCompany">Company</FieldLabel>
      <input type="hidden" name="truckCompany" value={company} />
      <Select
        value={company}
        onValueChange={(value) => setCompany(value === NOT_SET ? "" : value)}
      >
        <SelectTrigger id="truckCompany" className="w-full min-w-0">
          <SelectValue placeholder="Choose" />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value={NOT_SET}>Not set</SelectItem>
          {companies.map((name) => (
            <SelectItem key={name} value={name}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
