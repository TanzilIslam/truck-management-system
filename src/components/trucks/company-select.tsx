"use client";

import { ChevronDownIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Field, FieldLabel } from "@/components/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const COMPANIES = [
  "Tata Motors", "Ashok Leyland", "Isuzu Motors", "Hino Motors", "Eicher Motors",
  "Mahindra & Mahindra", "Volvo Trucks", "Foton Motor", "Dongfeng Motor", "FAW Group",
  "Mitsubishi Fuso", "MAN Truck & Bus", "Scania", "Hyundai Motor", "JAC", "JMC",
];

/** A menu of companies with a search field. */
export function CompanySelect({ defaultValue }: { defaultValue: string }) {
  const [company, setCompany] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  // Keeps a saved company that is not on the list.
  const companies =
    defaultValue && !COMPANIES.includes(defaultValue) ? [defaultValue, ...COMPANIES] : COMPANIES;

  function choose(value: string) {
    setCompany(value);
    setOpen(false);
  }

  return (
    <Field>
      <FieldLabel htmlFor="truckCompany">Company</FieldLabel>
      <input type="hidden" name="truckCompany" value={company} />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id="truckCompany"
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full min-w-0 justify-between border-input font-normal"
          >
            <span className={company ? "truncate" : "text-muted-foreground"}>
              {company || "Choose"}
            </span>
            <ChevronDownIcon className="text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-64 p-0"
          // On phones the keyboard would cover the list, so it opens on a tap.
          onOpenAutoFocus={(e) => {
            if (matchMedia("(pointer: coarse)").matches) e.preventDefault();
          }}
        >
          <Command>
            <CommandInput placeholder="Search company" />
            <CommandList>
              <CommandEmpty>No company found</CommandEmpty>
              <CommandGroup>
                {company && <CommandItem onSelect={() => choose("")}>Not set</CommandItem>}
                {companies.map((name) => (
                  <CommandItem
                    key={name}
                    value={name}
                    data-checked={name === company}
                    onSelect={() => choose(name)}
                  >
                    {name}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </Field>
  );
}
