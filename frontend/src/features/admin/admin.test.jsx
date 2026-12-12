import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { buildEvent } from "../../test/builders";
import { ADMIN, renderApp } from "../../test/renderApp";
import { failWith, replyWith } from "../../test/server";

const openAdmin = (events = [buildEvent()]) => {
  const loads = replyWith("get", "/events", () => ({ events }));
  return { loads, ...renderApp("/admin", { user: ADMIN }) };
};

const setValue = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const fillEvent = () => {
  setValue("Event code", "PLAY9");
  setValue("Name", "The Glass House");
  setValue("Venue", "Rang Mandir");
  setValue("Category", "theatre");
  setValue("Date and time", "2099-03-04T19:30");
  setValue("Ticket price (₹)", "450");
  setValue("Seats", "120");
};

describe("managing events", () => {
  it("summarises what is on sale", async () => {
    openAdmin([
      buildEvent(),
      buildEvent({ _id: "e2", name: "Late Show", availableSeats: 0 }),
    ]);

    expect(await screen.findByRole("row", { name: /Late Show/ })).toHaveTextContent("Sold out");
    expect(screen.getByText("Upcoming events", { selector: "dt" }).parentElement).toHaveTextContent("2");
    expect(screen.getByText("Seats available").parentElement).toHaveTextContent("80");
  });

  it("creates an event and reloads the list", async () => {
    const { user, loads } = openAdmin();
    const created = replyWith("post", "/events", { event: buildEvent({ name: "The Glass House" }) }, 201);

    await user.click(await screen.findByRole("button", { name: "Create event" }));
    const dialog = screen.getByRole("dialog");
    fillEvent();
    await user.click(within(dialog).getByRole("button", { name: "Create event" }));

    expect(await screen.findByText("The Glass House is on sale.")).toBeInTheDocument();
    expect(created[0].body).toEqual({
      eventCode: "PLAY9",
      name: "The Glass House",
      venue: "Rang Mandir",
      category: "theatre",
      dateTime: new Date(2099, 2, 4, 19, 30).toISOString(),
      ticketPrice: 450,
      availableSeats: 120,
    });
    await waitFor(() => expect(loads).toHaveLength(2));
  });

  it("rejects missing details and past dates", async () => {
    const { user } = openAdmin();

    await user.click(await screen.findByRole("button", { name: "Create event" }));
    setValue("Date and time", "2020-01-01T10:00");
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Create event" }));

    expect(screen.getByText("Choose a time in the future.")).toBeInTheDocument();
    expect(screen.getByText("Choose a category.")).toBeInTheDocument();
    expect(screen.getByLabelText("Event code")).toHaveFocus();
  });

  it("keeps the form open when the code is taken", async () => {
    const { user } = openAdmin();
    failWith("post", "/events", 409, "Event code already exists");

    await user.click(await screen.findByRole("button", { name: "Create event" }));
    fillEvent();
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Create event" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Event code already exists");
    expect(screen.getByLabelText("Name")).toHaveValue("The Glass House");
  });

  it("edits an event without touching its seats", async () => {
    const { user } = openAdmin();
    const updates = replyWith("put", "/events/e1", { event: buildEvent({ venue: "Town Hall" }) });

    await user.click(await screen.findByRole("button", { name: "Edit Monsoon Jazz Night" }));
    expect(screen.queryByLabelText("Seats")).not.toBeInTheDocument();
    setValue("Venue", "Town Hall");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(await screen.findByText("Monsoon Jazz Night is updated.")).toBeInTheDocument();
    expect(updates[0].body.venue).toBe("Town Hall");
    expect(updates[0].body).not.toHaveProperty("availableSeats");
  });

  it("adds a whole number of seats", async () => {
    const { user } = openAdmin();
    const additions = replyWith("post", "/events/e1/seats", { event: buildEvent({ availableSeats: 100 }) });

    await user.click(await screen.findByRole("button", { name: "Add seats Monsoon Jazz Night" }));
    await user.click(screen.getByRole("button", { name: "Add seats" }));
    expect(screen.getByText("Enter a whole number, 1 or more.")).toBeInTheDocument();

    setValue("Seats to add", "20");
    await user.click(screen.getByRole("button", { name: "Add seats" }));

    expect(await screen.findByText("Monsoon Jazz Night now has 100 seats available.")).toBeInTheDocument();
    expect(additions[0].body).toEqual({ seats: 20 });
  });

  it("deletes only after a warning about existing bookings", async () => {
    const { user } = openAdmin();
    const deletions = replyWith("delete", "/events/e1", { event: buildEvent() });

    await user.click(await screen.findByRole("button", { name: "Delete Monsoon Jazz Night" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("no longer cancel");
    expect(deletions).toHaveLength(0);
    await user.click(screen.getByRole("button", { name: "Delete event" }));

    expect(await screen.findByText("Monsoon Jazz Night is deleted.")).toBeInTheDocument();
    expect(deletions).toHaveLength(1);
  });
});
