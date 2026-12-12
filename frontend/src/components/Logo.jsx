import { Ticket } from "lucide-react";

export default function Logo() {
  return (
    <span className="inline-flex items-center gap-2 font-display text-3xl leading-none font-extrabold whitespace-nowrap">
      <Ticket aria-hidden="true" className="size-7 -rotate-12 fill-sun text-night" strokeWidth={1.5} />
      Box Office
    </span>
  );
}
