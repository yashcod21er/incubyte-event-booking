import { useId } from "react";

/** A labelled input, or a select when `options` is given, with its hint and error. */
export default function Field({ label, error, hint, options, className = "", ...props }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(" ");

  const controlProps = {
    id,
    "aria-invalid": Boolean(error),
    "aria-describedby": describedBy || undefined,
    className: `block min-h-12 w-full min-w-0 rounded-xl border bg-raised px-3.5 py-2 transition-colors placeholder:text-muted hover:border-muted ${
      error ? "border-danger" : "border-line"
    }`,
    ...props,
  };

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      {options ? (
        <select {...controlProps}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input {...controlProps} />
      )}
      {hint && (
        <p id={hintId} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
