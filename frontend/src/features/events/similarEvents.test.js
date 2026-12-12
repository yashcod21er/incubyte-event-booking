import { expect, it } from "vitest";
import { buildEvent } from "../../test/builders";
import { getSimilarEvents } from "./similarEvents";

it("suggests other events with seats, the same category first", () => {
  const current = buildEvent();
  const play = buildEvent({ _id: "play", category: "theatre" });
  const soldOut = buildEvent({ _id: "sold-out", availableSeats: 0 });
  const concert = buildEvent({ _id: "concert" });

  expect(getSimilarEvents(current, [play, current, soldOut, concert])).toEqual([concert, play]);
});
