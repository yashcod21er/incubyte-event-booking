import { LogOut } from "lucide-react";
import { Link, NavLink, Outlet, ScrollRestoration } from "react-router";
import Button from "../components/Button";
import Logo from "../components/Logo";
import { useAuth } from "../features/auth/authContext";

const navLinkClass = ({ isActive }) =>
  `inline-flex min-h-11 items-center rounded-xl px-3.5 font-semibold transition-colors ${
    isActive ? "bg-raised text-paper" : "text-muted hover:text-paper"
  }`;

export default function Layout() {
  const { user, isAdmin, logout } = useAuth();

  return (
    <>
      <a
        href="#main"
        className="sr-only rounded-xl bg-sun px-4 py-3 font-semibold text-night focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-30"
      >
        Skip to content
      </a>
      <header className="z-20 border-b border-line bg-night sm:sticky sm:top-0">
        <div className="page-width flex flex-wrap items-center gap-x-6 gap-y-1 py-3">
          <Link to="/" aria-label="Box Office, home" className="mr-auto inline-flex min-h-11 items-center">
            <Logo />
          </Link>
          {user ? (
            <>
              <nav aria-label="Main" className="order-last -mx-3.5 flex w-full gap-1 sm:order-none sm:mx-0 sm:w-auto">
                <NavLink to="/events" className={navLinkClass}>
                  What’s on
                </NavLink>
                <NavLink to="/bookings" className={navLinkClass}>
                  My bookings
                </NavLink>
                {isAdmin && (
                  <NavLink to="/admin" className={navLinkClass}>
                    Admin
                  </NavLink>
                )}
              </nav>
              <div className="flex items-center gap-4 sm:border-l sm:border-line sm:pl-6">
                <span className="hidden max-w-40 truncate lg:block">{user.name}</span>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex min-h-11 items-center gap-2 font-semibold text-muted transition-colors hover:text-paper"
                >
                  <LogOut aria-hidden="true" className="size-4.5" />
                  Log out
                </button>
              </div>
            </>
          ) : (
            <Button as={Link} to="/login" variant="secondary">
              Log in
            </Button>
          )}
        </div>
      </header>
      <main id="main" tabIndex={-1} className="pb-24 outline-none">
        <Outlet />
      </main>
      <ScrollRestoration />
    </>
  );
}
