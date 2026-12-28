import { SwipeRow } from "@/components/swipe-row";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** A row where several can be chosen. Checkboxes that look like ChoiceButton. */
export function MultiPick({
  name,
  label,
  options,
  selected = [],
  selectedFirst,
  emptyText,
}: {
  name: string;
  label: string;
  options: { value: string | number; label: string }[];
  selected?: readonly (string | number)[];
  /** For long lists, so that saved choices need no swiping. */
  selectedFirst?: boolean;
  emptyText?: string;
}) {
  const isSelected = (option: { value: string | number }) => selected.includes(option.value);
  const sorted = selectedFirst
    ? [...options.filter(isSelected), ...options.filter((option) => !isSelected(option))]
    : options;

  return (
    <SwipeRow label={label} showLabel>
      {options.length === 0 && <p className="text-sm text-muted-foreground">{emptyText}</p>}
      {sorted.map((option) => (
        <label
          key={option.value}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "relative cursor-pointer px-2 has-checked:border-primary has-checked:inset-ring has-checked:inset-ring-primary has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
          )}
        >
          <input
            type="checkbox"
            name={name}
            value={option.value}
            defaultChecked={isSelected(option)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </SwipeRow>
  );
}
