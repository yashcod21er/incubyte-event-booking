import Button from "./Button";

const panelClass = "rounded-2xl bg-surface px-6 py-16 text-center sm:px-10";

export function EmptyState({ title, children, action }) {
  return (
    <div className={panelClass}>
      <h2 className="text-4xl">{title}</h2>
      <p className="mx-auto mt-2 max-w-prose text-muted">{children}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ title, message, onRetry }) {
  return (
    <div role="alert" className={panelClass}>
      <h2 className="text-4xl">{title}</h2>
      <p className="mx-auto mt-2 max-w-prose text-muted">{message}</p>
      <Button className="mt-6" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

/** Placeholder blocks, sized by `itemClass` to match what is loading. */
export function LoadingBlocks({ label, count = 1, className = "", itemClass = "h-40" }) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className={`animate-pulse rounded-2xl bg-surface ${itemClass}`}
        />
      ))}
    </div>
  );
}
