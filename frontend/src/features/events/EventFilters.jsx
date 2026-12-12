import { Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import Button from "../../components/Button";
import Field from "../../components/Field";
import CategoryTiles from "./CategoryTiles";
import { getDateShortcuts, validateFilters } from "./filters";

/**
 * Edits a draft of the filters and hands it to `onApply` once it is valid.
 * `onSearch` also runs when the form itself is submitted.
 */
export default function EventFilters({ filters, onApply, onSearch }) {
  const [applied, setApplied] = useState(filters);
  const [draft, setDraft] = useState(filters);
  const [errors, setErrors] = useState({});
  const [isOpen, setIsOpen] = useState(false);

  // Back, Forward and "Clear filters" change the URL, so follow it.
  if (applied !== filters) {
    setApplied(filters);
    setDraft(filters);
    setErrors({});
  }

  const apply = (changes) => {
    const next = { ...draft, ...changes };
    const nextErrors = validateFilters(next);
    const isValid = Object.keys(nextErrors).length === 0;

    setDraft(next);
    setErrors(nextErrors);

    if (isValid) {
      onApply(next);
    } else {
      // Every field that can fail sits in the part that collapses on phones.
      setIsOpen(true);
    }

    return isValid;
  };

  const fieldProps = (name) => ({
    name,
    value: draft[name],
    error: errors[name],
    autoComplete: "off",
    onChange: (event) => setDraft({ ...draft, [name]: event.target.value }),
  });

  const handleSubmit = (event) => {
    event.preventDefault();

    if (apply({})) {
      onSearch();
    }
  };

  return (
    <>
      <form
        role="search"
        aria-label="Events"
        noValidate
        onSubmit={handleSubmit}
        className="relative -mt-16 rounded-2xl border border-line bg-surface p-5 sm:p-6"
      >
        <div className="grid items-start gap-4 lg:grid-cols-[1.4fr_1.2fr_1fr_1fr_0.75fr_0.75fr_auto]">
          <Field label="Event name" type="search" {...fieldProps("name")} />
          <div
            id="more-filters"
            className={`grid-cols-2 gap-4 lg:contents ${isOpen ? "grid" : "hidden"}`}
          >
            <Field label="Venue" type="search" className="col-span-2 lg:col-span-1" {...fieldProps("venue")} />
            <Field label="From" type="date" {...fieldProps("startDate")} />
            <Field label="To" type="date" {...fieldProps("endDate")} />
            <Field label="Min price (₹)" type="number" min="0" inputMode="decimal" {...fieldProps("minPrice")} />
            <Field label="Max price (₹)" type="number" min="0" inputMode="decimal" {...fieldProps("maxPrice")} />
          </div>
          <div className="flex gap-3 lg:mt-6.5">
            <Button
              variant="secondary"
              className="lg:hidden"
              aria-expanded={isOpen}
              aria-controls="more-filters"
              onClick={() => setIsOpen(!isOpen)}
            >
              <SlidersHorizontal aria-hidden="true" className="size-5" />
              Filters
            </Button>
            <Button type="submit" className="grow">
              <Search aria-hidden="true" className="size-5" />
              Search
            </Button>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {getDateShortcuts().map(({ label, startDate, endDate }) => {
            const isActive = draft.startDate === startDate && draft.endDate === endDate;

            return (
              <button
                key={label}
                type="button"
                aria-pressed={isActive}
                onClick={() =>
                  apply(isActive ? { startDate: "", endDate: "" } : { startDate, endDate })
                }
                className={`min-h-11 rounded-xl border px-4 text-sm font-semibold transition-colors ${
                  isActive
                    ? "border-sun bg-sun text-night"
                    : "border-line text-muted hover:border-muted hover:text-paper"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </form>
      <div className="mt-8">
        <CategoryTiles selected={draft.category} onSelect={(category) => apply({ category })} />
      </div>
    </>
  );
}
