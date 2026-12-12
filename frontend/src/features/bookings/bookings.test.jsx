import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { buildBooking, buildEvent, daysFromNow } from "../../test/builders";
import { CUSTOMER, renderApp } from "../../test/renderApp";
import { failWith, replyWith } from "../../test/server";

const section = async (name) =>
  (await screen.findByRole("heading", { name, level: 2 })).closest("section");

describe("my bookings", () => {
  it("separates upcoming, removed, past and cancelled bookings", async () => {
    replyWith("get", "/bookings/me", {
      bookings: [
        buildBooking(),
        buildBooking({ _id: "b2", eventId: null }),
        buildBooking({ _id: "b3", eventId: buildEvent({ name: "Old Gig", dateTime: daysFromNow(-3) }) }),
        buildBooking({ _id: "b4", eventId: buildEvent({ name: "Dropped Play" }), status: "cancelled" }),
      ],
    });
    renderApp("/bookings", { user: CUSTOMER });

    expect(await section("Upcoming")).toHaveTextContent("Monsoon Jazz Night");
    expect(await section("No longer listed")).toHaveTextContent("Event removed");
    expect(await section("Past")).toHaveTextContent("Old Gig");
    expect(await section("Cancelled")).toHaveTextContent("Dropped Play");
    expect(screen.getAllByRole("button", { name: /Cancel booking for/ })).toHaveLength(1);
  });

  it("cancels only after confirmation", async () => {
    replyWith("get", "/bookings/me", { bookings: [buildBooking()] });
    const cancellations = replyWith("post", "/bookings/b1/cancel", {
      booking: buildBooking({ eventId: "e1", status: "cancelled" }),
    });
    const { user } = renderApp("/bookings", { user: CUSTOMER });

    await user.click(await screen.findByRole("button", { name: /Cancel booking for/ }));
    const dialog = screen.getByRole("dialog", { name: "Cancel this booking?" });
    expect(dialog).toHaveTextContent("2 tickets");
    expect(cancellations).toHaveLength(0);

    await user.click(within(dialog).getByRole("button", { name: "Cancel booking" }));

    expect(await section("Cancelled")).toHaveTextContent("Monsoon Jazz Night");
    expect(screen.getByRole("status")).toHaveTextContent("Your booking for Monsoon Jazz Night is cancelled.");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("keeps the booking when the API refuses", async () => {
    replyWith("get", "/bookings/me", { bookings: [buildBooking()] });
    failWith("post", "/bookings/b1/cancel", 400, "Cannot cancel a booking after the event starts");
    const { user } = renderApp("/bookings", { user: CUSTOMER });

    await user.click(await screen.findByRole("button", { name: /Cancel booking for/ }));
    await user.click(screen.getByRole("button", { name: "Cancel booking" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("after the event starts");
    await user.click(screen.getByRole("button", { name: "Keep booking" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(await section("Upcoming")).toHaveTextContent("Monsoon Jazz Night");
  });

  it("points to the events page when there is nothing booked", async () => {
    replyWith("get", "/bookings/me", { bookings: [] });
    renderApp("/bookings", { user: CUSTOMER });

    expect(await screen.findByText("No bookings yet")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See what’s on" })).toHaveAttribute("href", "/events");
  });
});
