import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { saveSession } from "../api/session";
import { routes } from "../app/routes";
import AuthProvider from "../features/auth/AuthProvider";

export const CUSTOMER = { id: "u1", name: "Asha Rao", email: "asha@example.com", role: "user" };
export const ADMIN = { id: "a1", name: "Ravi Shah", email: "ravi@example.com", role: "admin" };

/** Renders the whole app at `path`, logged in as `user` when one is given. */
export const renderApp = (path, { user } = {}) => {
  if (user) {
    saveSession({ token: "test-token", user });
  }

  const router = createMemoryRouter(routes, { initialEntries: [path] });

  render(
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );

  return { user: userEvent.setup(), router };
};
