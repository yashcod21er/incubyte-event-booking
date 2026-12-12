import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../features/auth/authContext";

/** Sends visitors to log in, remembering the page they asked for. */
export function RequireUser() {
  const { user } = useAuth();
  const { pathname, search } = useLocation();

  return user ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace state={{ from: pathname + search }} />
  );
}

/** Hides admin pages from other users. The API enforces the same rule. */
export function RequireAdmin() {
  const { isAdmin } = useAuth();
  return isAdmin ? <Outlet /> : <Navigate to="/events" replace />;
}

/** Moves people who are already logged in on from the home, login and register pages. */
export function RequireGuest() {
  const { user } = useAuth();
  const { state } = useLocation();

  return user ? <Navigate to={state?.from ?? "/events"} replace /> : <Outlet />;
}
