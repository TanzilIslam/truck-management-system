import { PlusIcon } from "lucide-react";
import type { ReactNode } from "react";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * The top of a list that is searched as you type. Phones get the search with a
 * small add button beside it, which stays in view. `add` receives the button.
 */
export function ListHeader({
  title,
  count,
  placeholder,
  search,
  onSearch,
  addLabel,
  add,
}: {
  title: string;
  count: number;
  placeholder: string;
  search: string;
  onSearch: (search: string) => void;
  addLabel: string;
  add: (trigger: ReactNode) => ReactNode;
}) {
  return (
    <>
      <div className="max-md:sr-only">
        <PageHeader title={title} count={count}>
          {add(
            <Button size="lg" className="max-md:hidden">
              {addLabel}
            </Button>,
          )}
        </PageHeader>
      </div>
      <div className="flex gap-2 max-md:sticky max-md:top-0 max-md:z-20 max-md:-mx-4 max-md:-mt-2 max-md:mb-2 max-md:bg-background max-md:px-4 max-md:py-2">
        <Input
          type="search"
          aria-label={`Search ${title.toLowerCase()}`}
          placeholder={placeholder}
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
        {add(
          <Button size="icon" className="shrink-0 md:hidden">
            <PlusIcon />
            <span className="sr-only">{addLabel}</span>
          </Button>,
        )}
      </div>
    </>
  );
}
