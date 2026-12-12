import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { buildBooking, buildEvent, daysFromNow } from "../../test/builders";
import { CUSTOMER, renderApp } from "../../test/renderApp";
import { failWith, replyWith } from "../../test/server";

const jazz = buildEvent();
const comedy = buildEvent({
  _id: "e2",
  eventCode: "LAUGH1",
  name: "Late Night Stand-up",
  venue: "The Cellar",
  category: "comedy",
  dateTime: daysFromNow(9),
  ticketPrice: 0,
  availableSeats: 0,
});

describe("the events list", () => {
  it("shows price and availability for every event", async () => {
    replyWith("get", "/events", { events: [jazz, comedy] });
    renderApp("/events", { user: CUSTOMER });

    const jazzCard = await screen.findByRole("link", { name: /Monsoon Jazz Night/ });
    const comedyCard = screen.getByRole("link", { name: /Late Night Stand-up/ });

    expect(jazzCard).toHaveTextContent("₹1,200");
    expect(jazzCard).toHaveTextContent("80 seats left");
    expect(comedyCard).toHaveTextContent("Free");
    expect(comedyCard).toHaveTextContent("Sold out");
    expect(screen.getByText("2 events")).toBeInTheDocument();
  });

  it("features the soonest event that still has seats", async () => {
    const soldOutSooner = { ...comedy, dateTime: daysFromNow(1) };
    replyWith("get", "/events", { events: [soldOutSooner, jazz] });
    renderApp("/events", { user: CUSTOMER });

    const featured = await screen.findByRole("region", { name: "Next event" });
    expect(within(featured).getByRole("heading")).toHaveTextContent("Monsoon Jazz Night");
    expect(within(featured).getByRole("link", { name: "Book tickets" })).toHaveAttribute("href", "/events/e1");
  });

  it("offers a retry when loading fails", async () => {
    failWith("get", "/events", 500, "Internal server error");
    const { user } = renderApp("/events", { user: CUSTOMER });

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Something went wrong on our side");

    replyWith("get", "/events", { events: [jazz] });
    await user.click(within(alert).getByRole("button", { name: "Try again" }));

    expect(await screen.findByRole("link", { name: /Monsoon Jazz Night/ })).toBeInTheDocument();
  });
});

describe("searching", () => {
  it("sends the filters to the API and keeps them in the URL", async () => {
    replyWith("get", "/events", { events: [jazz, comedy] });
    const searches = replyWith("get", "/events/search", { events: [comedy] });
    const { user, router } = renderApp("/events", { user: CUSTOMER });

    await user.type(await screen.findByLabelText("Event name"), "stand-up");
    await user.type(screen.getByLabelText("Max price (₹)"), "500");
    await user.click(screen.getByRole("button", { name: "Comedy" }));

    expect(await screen.findByText("1 event")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Monsoon Jazz Night/ })).not.toBeInTheDocument();
    expect(Object.fromEntries(searches.at(-1).url.searchParams)).toEqual({
      name: "stand-up",
      maxPrice: "500",
      category: "comedy",
    });
    expect(router.state.location.search).toBe("?name=stand-up&category=comedy&maxPrice=500");
  });

  it("restores filters from the URL and clears them", async () => {
    replyWith("get", "/events", { events: [jazz] });
    replyWith("get", "/events/search", { events: [] });
    const { user } = renderApp("/events?venue=Nowhere", { user: CUSTOMER });

    expect(await screen.findByText("No events match")).toBeInTheDocument();
    expect(screen.getByLabelText("Venue")).toHaveValue("Nowhere");

    await user.click(screen.getByRole("button", { name: "Show all events" }));

    expect(await screen.findByRole("link", { name: /Monsoon Jazz Night/ })).toBeInTheDocument();
    expect(screen.getByLabelText("Venue")).toHaveValue("");
  });

  it("does not search a price range that runs backwards", async () => {
    replyWith("get", "/events", { events: [jazz] });
    const searches = replyWith("get", "/events/search", { events: [] });
    const { user } = renderApp("/events", { user: CUSTOMER });

    await user.type(await screen.findByLabelText("Min price (₹)"), "900");
    await user.type(screen.getByLabelText("Max price (₹)"), "100");
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(screen.getByText("Enter at least the minimum price.")).toBeInTheDocument();
    expect(searches).toHaveLength(0);
  });
});

describe("booking tickets", () => {
  it("shows the total, books, and confirms", async () => {
    let seats = 80;
    replyWith("get", "/events", () => ({ events: [{ ...jazz, availableSeats: seats }] }));
    const bookings = replyWith("post", "/events/e1/book", () => {
      seats = 77;
      return { booking: buildBooking({ eventId: "e1", tickets: 3, totalPrice: 3600 }) };
    }, 201);
    const { user } = renderApp("/events/e1", { user: CUSTOMER });

    const addOne = await screen.findByRole("button", { name: "Add one ticket" });
    await user.click(addOne);
    await user.click(addOne);
    expect(screen.getByText("₹3,600")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Book 3 tickets" }));

    expect(await screen.findByRole("heading", { name: "You’re booked" })).toBeInTheDocument();
    expect(screen.getByText("3 tickets, ₹3,600 in total.")).toBeInTheDocument();
    expect(bookings[0].body).toEqual({ tickets: 3 });
    expect(await screen.findByText("77 seats left")).toBeInTheDocument();
  });

  it("keeps the confirmation when refreshing the seat count fails", async () => {
    replyWith("get", "/events", { events: [jazz] });
    replyWith("post", "/events/e1/book", { booking: buildBooking({ eventId: "e1" }) }, 201);
    const { user } = renderApp("/events/e1", { user: CUSTOMER });

    const book = await screen.findByRole("button", { name: "Book 1 ticket" });
    const refreshes = failWith("get", "/events", 500, "Internal server error");
    await user.click(book);

    await waitFor(() => expect(refreshes).toHaveLength(1));
    expect(await screen.findByRole("heading", { name: "You’re booked" })).toBeInTheDocument();
  });

  it("refuses more tickets than there are seats", async () => {
    replyWith("get", "/events", { events: [{ ...jazz, availableSeats: 2 }] });
    const { user } = renderApp("/events/e1", { user: CUSTOMER });

    const quantity = await screen.findByLabelText("Tickets");
    await user.clear(quantity);
    await user.type(quantity, "5");
    await user.click(screen.getByRole("button", { name: "Book tickets" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Only 2 seats left");
  });

  it("refreshes availability when someone else takes the last seats", async () => {
    let seats = 1;
    replyWith("get", "/events", () => ({ events: [{ ...jazz, availableSeats: seats }] }));
    failWith("post", "/events/e1/book", 409, "Not enough seats available");
    const { user } = renderApp("/events/e1", { user: CUSTOMER });

    const book = await screen.findByRole("button", { name: "Book 1 ticket" });
    seats = 0;
    await user.click(book);

    expect(await screen.findByRole("heading", { name: "Sold out" })).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Not enough seats available");
  });

  it("explains when the event is no longer listed", async () => {
    replyWith("get", "/events", { events: [] });
    renderApp("/events/e1", { user: CUSTOMER });

    expect(await screen.findByText("This event isn’t on sale")).toBeInTheDocument();
  });

  it("goes back to the filtered list it came from", async () => {
    replyWith("get", "/events/search", { events: [jazz] });
    replyWith("get", "/events", { events: [jazz] });
    const { user, router } = renderApp("/events?name=jazz", { user: CUSTOMER });

    await user.click(await screen.findByRole("link", { name: /Monsoon Jazz Night/ }));
    await user.click(screen.getByRole("link", { name: /All events/ }));

    expect(router.state.location.search).toBe("?name=jazz");
  });
});
