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
  value: outerValue,
  onChange,
  unit,
  emptyLabel = "Not set",
  modal,
  error,
}: {
  name: string;
  label: string;
  options: { value: string | number; label: string }[];
  defaultValue?: string | number | null;
  /** Only when the value is kept outside, together with `onChange`. */
  value?: string;
  onChange?: (value: string) => void;
  /** For numbers, like "ft". A number that is not on the list can then be typed. */
  unit?: string;
  /** The choice that removes the value. */
  emptyLabel?: string;
  /** Needed inside a popup, or the list does not scroll. */
  modal?: boolean;
  error?: string;
}) {
  const [innerValue, setValue] = useState(String(defaultValue ?? ""));
  const value = outerValue ?? innerValue;
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selected =
    options.find((option) => String(option.value) === value) ??
    (unit && value ? { value, label: `${value} ${unit}` } : undefined);

  const typed = unit && Number(search) > 0 ? String(Number(search)) : "";
  const isNew = typed && !options.some((option) => String(option.value) === typed);

  function choose(next: string) {
    setValue(next);
    setOpen(false);
    setSearch("");
    onChange?.(next);
  }

  return (
    <Field data-invalid={!!error}>
      <input type="hidden" name={name} value={value} />
      <div className="relative">
        <Popover
          modal={modal}
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            setSearch("");
          }}
        >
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
              <CommandInput
                placeholder={`Search ${label.toLowerCase()}`}
                inputMode={unit ? "decimal" : undefined}
                value={search}
                onValueChange={setSearch}
              />
              <CommandList>
                <CommandEmpty>Nothing found</CommandEmpty>
                <CommandGroup>
                  {selected && <CommandItem onSelect={() => choose("")}>{emptyLabel}</CommandItem>}
                  {options.map((option) => (
                    <CommandItem
                      key={option.value}
                      // Two clients can have the same name.
                      value={String(option.value)}
                      keywords={[option.label]}
                      data-checked={String(option.value) === value}
                      onSelect={() => choose(String(option.value))}
                    >
                      {option.label}
                    </CommandItem>
                  ))}
                  {isNew && (
                    <CommandItem value="typed" keywords={[search]} onSelect={() => choose(typed)}>
                      Use {typed} {unit}
                    </CommandItem>
                  )}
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
