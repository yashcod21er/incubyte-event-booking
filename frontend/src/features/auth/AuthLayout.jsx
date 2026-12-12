import { Link } from "react-router";
import Logo from "../../components/Logo";
import Photo from "../../components/Photo";

/** Splits the screen between a live-event photo and a form. */
export default function AuthLayout({ title, intro, children }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <header className="relative isolate flex min-h-64 flex-col justify-between overflow-hidden p-5 sm:p-8 lg:p-12">
        <Photo
          file="concert-sunset"
          sizes="(min-width: 64rem) 56vw, 100vw"
          isPriority
          className="absolute inset-0 -z-10 size-full"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/45 to-night/40" />
        <Link to="/" aria-label="Box Office, home" className="inline-flex min-h-11 items-center self-start">
          <Logo />
        </Link>
        <p className="max-w-2xl font-display text-5xl leading-[0.92] font-extrabold text-balance sm:text-6xl lg:text-[clamp(4.5rem,7vw,7.5rem)]">
          Good nights start with a ticket.
        </p>
      </header>
      <main className="mx-auto flex w-full max-w-md flex-col justify-center px-5 py-10 sm:px-0 lg:py-16">
        <h1 className="text-6xl leading-none font-extrabold">{title}</h1>
        <p className="mt-3 mb-8 text-muted">{intro}</p>
        {children}
      </main>
    </div>
  );
}
