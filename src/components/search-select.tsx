"use client";

import { ChevronDownIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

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

type Option = { value: string | number; label: string };

/** The box, and the list with a search field that it opens. */
function SelectBox({
  id,
  label,
  text,
  numeric,
  error,
  open,
  onOpenChange,
  search,
  onSearch,
  emptyText = "Nothing found",
  children,
}: {
  id: string;
  label: string;
  /** What is chosen. */
  text?: string;
  numeric?: boolean;
  error?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  search: string;
  onSearch: (search: string) => void;
  emptyText?: string;
  children: ReactNode;
}) {
  return (
    <Field data-invalid={!!error}>
      <div className="relative">
        {/* Modal, or the list does not scroll inside a popup. */}
        <Popover modal open={open} onOpenChange={onOpenChange}>
          <PopoverTrigger asChild>
            <Button
              id={id}
              type="button"
              variant="outline"
              role="combobox"
              aria-expanded={open}
              aria-invalid={!!error}
              className="h-auto min-h-8 w-full min-w-0 justify-between border-input py-1 text-left font-normal whitespace-normal pointer-coarse:h-auto pointer-coarse:min-h-9"
            >
              <span className={text ? "line-clamp-3 min-w-0 break-words" : "whitespace-nowrap text-muted-foreground"}>
                {text || label}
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
                inputMode={numeric ? "decimal" : undefined}
                value={search}
                onValueChange={onSearch}
              />
              <CommandList>
                <CommandEmpty>{emptyText}</CommandEmpty>
                <CommandGroup>{children}</CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        <BorderLabel htmlFor={id} hidden={!text}>
          {label}
        </BorderLabel>
      </div>
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}

function OptionItem({
  option,
  checked,
  onSelect,
}: {
  option: Option;
  checked: boolean;
  onSelect: () => void;
}) {
  return (
    <CommandItem
      // Two clients can have the same name.
      value={String(option.value)}
      keywords={[option.label]}
      data-checked={checked}
      onSelect={onSelect}
    >
      {option.label}
    </CommandItem>
  );
}

/** A select box with a search field. */
export function SearchSelect({
  name,
  label,
  options,
  defaultValue,
  value: outerValue,
  onChange,
  unit,
  emptyLabel = "Not set",
  error,
}: {
  name: string;
  label: string;
  options: Option[];
  defaultValue?: string | number | null;
  /** Only when the value is kept outside, together with `onChange`. */
  value?: string;
  onChange?: (value: string) => void;
  /** For numbers, like "ft". A number that is not on the list can then be typed. */
  unit?: string;
  /** The choice that removes the value. null when there must be one. */
  emptyLabel?: string | null;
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

  function changeOpen(next: boolean) {
    setOpen(next);
    setSearch("");
  }

  function choose(next: string) {
    setValue(next);
    changeOpen(false);
    onChange?.(next);
  }

  return (
    <>
      <input type="hidden" name={name} value={value} />
      <SelectBox
        id={name}
        label={label}
        text={selected?.label}
        numeric={!!unit}
        error={error}
        open={open}
        onOpenChange={changeOpen}
        search={search}
        onSearch={setSearch}
      >
        {selected && emptyLabel !== null && (
          <CommandItem onSelect={() => choose("")}>{emptyLabel}</CommandItem>
        )}
        {options.map((option) => (
          <OptionItem
            key={option.value}
            option={option}
            checked={String(option.value) === value}
            onSelect={() => choose(String(option.value))}
          />
        ))}
        {isNew && (
          <CommandItem value="typed" keywords={[search]} onSelect={() => choose(typed)}>
            Use {typed} {unit}
          </CommandItem>
        )}
      </SelectBox>
    </>
  );
}

/** Like SearchSelect, but several can be chosen, so the list stays open. */
export function SearchMultiSelect({
  name,
  label,
  options,
  defaultValue = [],
  emptyText,
}: {
  name: string;
  label: string;
  options: Option[];
  defaultValue?: readonly (string | number)[];
  /** When there are no options at all. */
  emptyText?: string;
}) {
  const [values, setValues] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  // In the order of the list, not the order of the taps.
  const selected = options.filter((option) => values.includes(option.value));

  function toggle({ value }: Option) {
    setValues(values.includes(value) ? values.filter((v) => v !== value) : [...values, value]);
    setSearch("");
  }

  return (
    <>
      {selected.map((option) => (
        <input key={option.value} type="hidden" name={name} value={option.value} />
      ))}
      <SelectBox
        id={name}
        label={label}
        text={selected.map((option) => option.label).join(", ")}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          setSearch("");
        }}
        search={search}
        onSearch={setSearch}
        emptyText={options.length === 0 ? emptyText : undefined}
      >
        {options.map((option) => (
          <OptionItem
            key={option.value}
            option={option}
            checked={values.includes(option.value)}
            onSelect={() => toggle(option)}
          />
        ))}
      </SelectBox>
    </>
  );
}
