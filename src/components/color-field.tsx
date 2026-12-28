"use client";

import { PaletteIcon, XIcon } from "lucide-react";
import { useState } from "react";

import { BorderLabel } from "@/components/border-label";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

/** Opens the color picker of the phone or browser. Saves a code like "#ff0000". */
export function ColorField({
  name,
  label,
  shortLabel,
  defaultValue = "",
}: {
  name: string;
  label: string;
  /** Shown in the field, which is narrow. */
  shortLabel: string;
  defaultValue?: string;
}) {
  const [color, setColor] = useState(defaultValue);
  const code = /^#[0-9a-f]{6}/i.exec(color)?.[0];

  return (
    <Field>
      <input type="hidden" name={name} value={color} />
      <div className="relative flex h-8 items-center gap-1 rounded-lg border border-input pl-1 has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50 pointer-coarse:h-9">
        <div className="relative flex h-6 min-w-0 flex-1 items-center">
          {code ? (
            <span className="mt-2 h-4 w-full rounded-sm border" style={{ backgroundColor: code }} />
          ) : (
            <span className="flex min-w-0 items-center gap-1.5 pl-1 text-sm text-muted-foreground">
              {!color && <PaletteIcon className="size-4 shrink-0" />}
              {/* An old color can be a word, like "Red". */}
              <span className="truncate">{color || shortLabel}</span>
            </span>
          )}
          {/* On top of the preview, so that a tap opens the picker. Starts at grey,
              because choosing the color it already has does not count as a change. */}
          <input
            id={name}
            type="color"
            aria-label={label}
            value={code ?? "#808080"}
            onChange={(e) => setColor(e.target.value)}
            className="absolute -inset-y-1.5 inset-x-0 h-9 w-full cursor-pointer opacity-0"
          />
        </div>
        {color && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="w-6 pointer-coarse:w-7"
            aria-label={`Remove ${label.toLowerCase()}`}
            onClick={() => setColor("")}
          >
            <XIcon />
          </Button>
        )}
        <BorderLabel htmlFor={name} hidden={!color}>
          {shortLabel}
        </BorderLabel>
      </div>
    </Field>
  );
}
