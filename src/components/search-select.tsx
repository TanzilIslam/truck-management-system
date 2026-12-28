"use client";

import { ChevronDownIcon } from "lucide-react";
import { useState } from "react";

import { BorderLabel } from "@/components/border-label";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Field, FieldError } from "@/components/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/** A menu with a search field. */
export function SearchSelect({
  name,
  label,
  options,
  defaultValue,
  error,
}: {
  name: string;
  label: string;
  options: { value: string | number; label: string }[];
  defaultValue?: string | number | null;
  error?: string;
}) {
  const [value, setValue] = useState(String(defaultValue ?? ""));
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => String(option.value) === value);

  function choose(next: string) {
    setValue(next);
    setOpen(false);
  }

  return (
    <Field data-invalid={!!error}>
      <input type="hidden" name={name} value={value} />
      <div className="relative">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              id={name}
              type="button"
              variant="outline"
              role="combobox"
              aria-expanded={open}
              aria-invalid={!!error}
              className="w-full min-w-0 justify-between border-input font-normal"
            >
              <span className={selected ? "truncate" : "text-muted-foreground"}>
                {selected?.label ?? label}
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
            <Command
              // Only real matches. By default "fan" also finds "Foton Motor".
              filter={(_, search, keywords) =>
                keywords?.join(" ").toLowerCase().includes(search.trim().toLowerCase()) ? 1 : 0
              }
            >
              <CommandInput placeholder={`Search ${label.toLowerCase()}`} />
              <CommandList>
                <CommandEmpty>Nothing found</CommandEmpty>
                <CommandGroup>
                  {selected && <CommandItem onSelect={() => choose("")}>Not set</CommandItem>}
                  {options.map((option) => (
                    <CommandItem
                      key={option.value}
                      // Two clients can have the same name.
                      value={String(option.value)}
                      keywords={[option.label]}
                      data-checked={option === selected}
                      onSelect={() => choose(String(option.value))}
                    >
                      {option.label}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        <BorderLabel htmlFor={name} hidden={!selected}>
          {label}
        </BorderLabel>
      </div>
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}
