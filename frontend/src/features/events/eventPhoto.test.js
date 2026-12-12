import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildEvent } from "../../test/builders";
import { CATEGORIES } from "./categories";
import { getEventPhoto } from "./eventPhoto";

describe("event photos", () => {
  it("prefers a photo that suits the event’s name", () => {
    expect(getEventPhoto(buildEvent({ name: "Winter Jazz Night" }))).toBe("concert-trumpet");
    expect(getEventPhoto(buildEvent({ name: "City Half Marathon", category: "sports" }))).toBe("sports-marathon");
  });

  it("keeps a specific photo away from events it does not suit", () => {
    const files = ["A", "B", "C", "D", "E"].map((eventCode) =>
      getEventPhoto(buildEvent({ name: "Letterpress for Beginners", category: "workshop", eventCode }))
    );

    expect(files).not.toContain("workshop-pottery");
  });

  it("gives an event the same photo every time", () => {
    const event = buildEvent({ name: "The Glass House", category: "theatre" });
    expect(getEventPhoto(event)).toBe(getEventPhoto({ ...event }));
  });

  it.each(CATEGORIES)("has photo files for $value events", ({ value, photo }) => {
    const files = ["A", "B", "C", "D", "E"].map((eventCode) =>
      getEventPhoto(buildEvent({ name: "Untitled", category: value, eventCode }))
    );

    [...files, photo].forEach((file) => {
      expect(existsSync(`public/photos/${file}-640.webp`)).toBe(true);
      expect(existsSync(`public/photos/${file}-1600.webp`)).toBe(true);
    });
  });
});
