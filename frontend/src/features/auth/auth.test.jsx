import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { readSession } from "../../api/session";
import { ADMIN, CUSTOMER, renderApp } from "../../test/renderApp";
import { dropConnection, failWith, replyWith } from "../../test/server";

const fillLogin = async (user, password = "correct-horse") => {
  await user.type(screen.getByLabelText("Email"), "asha@example.com");
  await user.type(screen.getByLabelText("Password"), password);
  await user.click(screen.getByRole("button", { name: "Log in" }));
};

describe("logging in", () => {
  it("opens the events page and sends the token from then on", async () => {
    const logins = replyWith("post", "/auth/login", { token: "abc", user: CUSTOMER });
    const eventRequests = replyWith("get", "/events", { events: [] });
    const { user } = renderApp("/login");

    await fillLogin(user);

    expect(await screen.findByRole("heading", { name: "What’s on" })).toBeInTheDocument();
    expect(await screen.findByText("Nothing on sale yet")).toBeInTheDocument();
    expect(logins[0].body).toEqual({ email: "asha@example.com", password: "correct-horse" });
    expect(eventRequests[0].token).toBe("Bearer abc");
  });

  it("returns to the page that needed a login", async () => {
    replyWith("post", "/auth/login", { token: "abc", user: CUSTOMER });
    replyWith("get", "/bookings/me", { bookings: [] });
    const { user, router } = renderApp("/bookings");

    await fillLogin(user);

    expect(await screen.findByRole("heading", { name: "My bookings" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/bookings");
  });

  it("shows the API’s message when the details are wrong", async () => {
    failWith("post", "/auth/login", 401, "Invalid email or password");
    const { user } = renderApp("/login");

    await fillLogin(user, "wrong-password");

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password");
    expect(readSession()).toBeNull();
  });

  it("explains when the server can’t be reached", async () => {
    dropConnection("post", "/auth/login");
    const { user } = renderApp("/login");

    await fillLogin(user);

    expect(await screen.findByRole("alert")).toHaveTextContent("can’t reach the server");
  });

  it("validates the fields before calling the API", async () => {
    const { user } = renderApp("/login");

    await user.type(screen.getByLabelText("Email"), "asha");
    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(screen.getByLabelText("Email")).toHaveAccessibleDescription(/like name@example.com/);
    expect(screen.getByLabelText("Email")).toHaveFocus();
    expect(screen.getByText("Enter your password.")).toBeInTheDocument();
  });
});

describe("registering", () => {
  const fillRegistration = async (user) => {
    await user.type(screen.getByLabelText("Name"), "Asha Rao");
    await user.type(screen.getByLabelText("Email"), "asha@example.com");
    await user.type(screen.getByLabelText("Password"), "correct-horse");
    await user.click(screen.getByRole("button", { name: "Create account" }));
  };

  it("creates the account and logs straight in", async () => {
    const registrations = replyWith("post", "/auth/register", { user: CUSTOMER }, 201);
    replyWith("post", "/auth/login", { token: "abc", user: CUSTOMER });
    replyWith("get", "/events", { events: [] });
    const { user } = renderApp("/register");

    await fillRegistration(user);

    expect(await screen.findByRole("heading", { name: "What’s on" })).toBeInTheDocument();
    expect(registrations[0].body).toEqual({
      name: "Asha Rao",
      email: "asha@example.com",
      password: "correct-horse",
    });
  });

  it("finishes at the login page when the account is made but login fails", async () => {
    replyWith("post", "/auth/register", { user: CUSTOMER }, 201);
    failWith("post", "/auth/login", 500, "Internal server error");
    const { user } = renderApp("/register");

    await fillRegistration(user);

    expect(await screen.findByText(/Your account is ready/)).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveValue("asha@example.com");
  });

  it("shows when the email is already taken", async () => {
    failWith("post", "/auth/register", 409, "Email already registered");
    const { user } = renderApp("/register");

    await fillRegistration(user);

    expect(await screen.findByRole("alert")).toHaveTextContent("Email already registered");
  });

  it("asks for a longer password", async () => {
    const { user } = renderApp("/register");

    await user.type(screen.getByLabelText("Password"), "short");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(screen.getByText("Use at least 8 characters.")).toBeInTheDocument();
    expect(screen.getByText("Enter your name.")).toBeInTheDocument();
  });
});

describe("the session", () => {
  it("ends with an explanation when the API rejects the token", async () => {
    failWith("get", "/events", 401, "Invalid or expired token");
    renderApp("/events", { user: CUSTOMER });

    expect(await screen.findByText(/Your session has ended/)).toBeInTheDocument();
    expect(readSession()).toBeNull();
  });

  it("is cleared by logging out", async () => {
    replyWith("get", "/events", { events: [] });
    const { user } = renderApp("/events", { user: CUSTOMER });

    await user.click(screen.getByRole("button", { name: "Log out" }));

    expect(screen.getByRole("heading", { name: "Log in" })).toBeInTheDocument();
    expect(screen.queryByText(/Your session has ended/)).not.toBeInTheDocument();
    expect(readSession()).toBeNull();
  });
});

describe("admin access", () => {
  it("keeps customers out of the admin page", async () => {
    replyWith("get", "/events", { events: [] });
    const { router } = renderApp("/admin", { user: CUSTOMER });

    expect(await screen.findByRole("heading", { name: "What’s on" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/events");
    expect(screen.queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
  });

  it("links admins to it", async () => {
    replyWith("get", "/events", { events: [] });
    renderApp("/events", { user: ADMIN });

    expect(await screen.findByRole("link", { name: "Admin" })).toBeInTheDocument();
  });
});
