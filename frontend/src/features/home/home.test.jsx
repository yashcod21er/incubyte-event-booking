import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CUSTOMER, renderApp } from "../../test/renderApp";
import { replyWith } from "../../test/server";

describe("the home page", () => {
  it("is open to visitors and offers a login", async () => {
    const { user } = renderApp("/");

    expect(screen.getByRole("heading", { name: /worth going out for/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Log out" })).not.toBeInTheDocument();

    await user.click(screen.getAllByRole("link", { name: "Log in" })[0]);

    expect(screen.getByRole("heading", { name: "Log in" })).toBeInTheDocument();
  });

  it("opens the chosen category after logging in", async () => {
    replyWith("post", "/auth/login", { token: "abc", user: CUSTOMER });
    replyWith("get", "/events", { events: [] });
    const searches = replyWith("get", "/events/search", { events: [] });
    const { user, router } = renderApp("/");

    await user.click(screen.getByRole("link", { name: "Theatre" }));
    await user.type(screen.getByLabelText("Email"), "asha@example.com");
    await user.type(screen.getByLabelText("Password"), "correct-horse");
    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByText("No events match")).toBeInTheDocument();
    expect(router.state.location.search).toBe("?category=theatre");
    expect(searches).toHaveLength(1);
  });

  it("takes logged-in users straight to the events", async () => {
    replyWith("get", "/events", { events: [] });
    const { router } = renderApp("/", { user: CUSTOMER });

    expect(await screen.findByRole("heading", { name: "What’s on" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/events");
  });
});
