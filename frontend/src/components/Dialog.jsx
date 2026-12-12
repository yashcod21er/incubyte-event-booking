import { useEffect, useId, useRef } from "react";

/** A modal built on the native dialog, which traps focus and closes on Escape. */
export default function Dialog({ title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-lg overscroll-contain rounded-2xl border border-line bg-surface p-6 text-paper backdrop:bg-night/80 sm:p-8"
    >
      <h2 id={titleId} className="mb-4 text-3xl leading-none wrap-anywhere">
        {title}
      </h2>
      {children}
    </dialog>
  );
}
