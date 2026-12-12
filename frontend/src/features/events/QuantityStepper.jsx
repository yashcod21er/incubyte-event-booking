import { Minus, Plus } from "lucide-react";
import { useId } from "react";

const stepClass =
  "grid size-13 shrink-0 place-items-center rounded-xl bg-raised transition-colors hover:bg-line disabled:pointer-events-none disabled:opacity-40";

export default function QuantityStepper({ label, value, max, error, onChange }) {
  const id = useId();
  const quantity = Number(value) || 0;

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="text-lg font-semibold">
          {label}
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Remove one ticket"
            disabled={quantity <= 1}
            onClick={() => onChange(String(quantity - 1))}
            className={stepClass}
          >
            <Minus aria-hidden="true" className="size-5" />
          </button>
          <input
            id={id}
            inputMode="numeric"
            autoComplete="off"
            value={value}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(event) => onChange(event.target.value)}
            className={`h-13 w-16 rounded-xl border bg-night text-center text-xl font-semibold tabular-nums ${
              error ? "border-danger" : "border-line"
            }`}
          />
          <button
            type="button"
            aria-label="Add one ticket"
            disabled={quantity >= max}
            onClick={() => onChange(String(quantity + 1))}
            className={stepClass}
          >
            <Plus aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
